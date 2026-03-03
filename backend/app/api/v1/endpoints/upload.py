

import logging
import datetime
import hashlib
import json
from typing import List, Dict, Any, Optional
from fastapi import APIRouter, UploadFile, File, Depends, HTTPException, Request, BackgroundTasks
from app.core.auth import get_current_user
from bson import ObjectId

# Service Imports
from app.services.parser.manager import ParserManager
from app.services.normalizer.engine import LogicNormalizer
from app.services.evaluator.engine import EvaluationEngine
from app.services.evaluator.rubrics import DEFAULT_RUBRIC
from app.services.ai_feedback.gemini_service import GeminiFeedbackService

logger = logging.getLogger("uvicorn.error")
router = APIRouter()
feedback_service = GeminiFeedbackService()

# --- HELPER: TOPOLOGY HASHING (Scalability) ---
def generate_topology_hash(logic_structure: Dict) -> str:
    """Generates a unique MD5 hash based on nodes and edges to cluster similar logic."""
    try:
        logic_map = logic_structure.get('logic_map', {})
        logic_string = json.dumps(logic_map, sort_keys=True)
        return hashlib.md5(logic_string.encode()).hexdigest()
    except:
        return "unknown_topology"

# --- ASYNC PIPELINE WORKER ---
async def process_submission_task(
    submission_id: str,
    file_bytes: bytes,
    content_type: str,
    filename: str,
    challenge_id: Optional[str],
    uid: str,
    email: str,
    db
):
    """ Executes Parser, Normalizer, Evaluator, and AI Feedback in background. """
    try:
        # 1. PARSE (Vision/OCR)
        raw_content = await ParserManager.process_file_content(file_bytes, content_type)
        
        # 2. NORMALIZE (Text to Logic Graph)
        logic_structure = LogicNormalizer.normalize_text(raw_content)

        # 3. CLUSTERING METADATA
        t_hash = generate_topology_hash(logic_structure)
        v_confidence = 0.98 if len(raw_content) > 20 else 0.45 

        collection = "terminal_evaluations" if challenge_id else "submissions"

        if challenge_id:
            # TERMINAL CHALLENGE LOGIC
            challenge_ref = await db["terminal_challenges"].find_one({"challenge_id": challenge_id})
            target_keywords = challenge_ref.get("evaluation_keywords", []) if challenge_ref else []
            found_logic = [kw for kw in target_keywords if kw.lower() in raw_content.lower()]
            score = (len(found_logic) / len(target_keywords)) * 100 if target_keywords else 100
            
            evaluation_result = {
                "mode": "TERMINAL_STRICT",
                "score_summary": {"total": len(found_logic), "max": len(target_keywords), "percentage": score},
                "breakdown": [] 
            }
        else:
            # GENERAL EVALUATION
            evaluation_result = EvaluationEngine.evaluate(logic_structure, DEFAULT_RUBRIC)
            score = evaluation_result.get('score_summary', {}).get('percentage', 0)

        # 4. AI FEEDBACK
        ai_feedback = await feedback_service.generate_feedback(
            raw_text=raw_content,
            logic_map=logic_structure.get('logic_map', {}),
            evaluation=evaluation_result
        )

        # 5. FINAL UPDATE
        update_data = {
            "raw_content": raw_content,
            "logic_structure": logic_structure, 
            "topology_hash": t_hash,
            "vision_confidence": v_confidence,
            "evaluation": evaluation_result,
            "ai_mentor_feedback": ai_feedback,
            "metadata.score_percentage": score,
            "metadata.status": "COMPLETED",
            "metadata.processed_at": datetime.datetime.utcnow()
        }

        await db[collection].update_one({"_id": ObjectId(submission_id)}, {"$set": update_data})
        logger.info(f"Pipeline Complete: {submission_id}")

    except Exception as e:
        logger.error(f"Background Pipeline Failure: {str(e)}")
        collection = "terminal_evaluations" if challenge_id else "submissions"
        await db[collection].update_one(
            {"_id": ObjectId(submission_id)}, 
            {"$set": {"metadata.status": "FAILED", "metadata.error": str(e)}}
        )



@router.post("/upload")
async def upload_submission(
    request: Request,
    background_tasks: BackgroundTasks,
    file: UploadFile = File(...),
    challenge_id: str = None, 
    current_user: dict = Depends(get_current_user)
):
    db = request.app.mongodb
    uid = current_user.get("uid")
    email = current_user.get("email")
    file_bytes = await file.read()
    
    submission_doc = {
        "user_id": uid,
        "email": email,
        "challenge_id": challenge_id,
        "filename": file.filename,
        "timestamp": datetime.datetime.utcnow(),
        "mime_type": file.content_type,
        "is_terminal": bool(challenge_id),
        "metadata": {
            "pipeline_version": "V5_SCALABLE_CLUSTER",
            "status": "PROCESSING",
            "score_percentage": 0
        }
    }

    collection = "terminal_evaluations" if challenge_id else "submissions"
    result = await db[collection].insert_one(submission_doc)
    submission_id = str(result.inserted_id)

    background_tasks.add_task(
        process_submission_task,
        submission_id=submission_id, file_bytes=file_bytes,
        content_type=file.content_type, filename=file.filename,
        challenge_id=challenge_id, uid=uid, email=email, db=db
    )

    return {"meta": {"id": submission_id, "status": "accepted"}, "data": {"message": "Analysis started."}}

@router.get("/history")
async def get_history(request: Request, current_user: dict = Depends(get_current_user)):
    db = request.app.mongodb
    uid = current_user.get("uid")
    try:
        projection = {"filename": 1, "timestamp": 1, "metadata.score_percentage": 1, "mime_type": 1, "is_terminal": 1}
        
        subs = await db["submissions"].find({"user_id": uid}, projection).sort("timestamp", -1).to_list(25)
        terms = await db["terminal_evaluations"].find({"user_id": uid}, projection).sort("timestamp", -1).to_list(25)
        
        combined = (subs or []) + (terms or [])
        combined.sort(key=lambda x: x.get("timestamp", datetime.datetime.min), reverse=True)
        
        formatted_history = []
        for doc in combined:
            formatted_history.append({
                "id": str(doc["_id"]),
                "filename": doc.get("filename", "Untitled"),
                "timestamp": doc["timestamp"].isoformat() if isinstance(doc.get("timestamp"), datetime.datetime) else doc.get("timestamp"),
                "score": doc.get("metadata", {}).get("score_percentage", 0),
                "is_terminal": doc.get("is_terminal", False)
            })
        return {"status": "success", "data": formatted_history}
    except Exception as e:
        logger.error(f"History Retrieval Error: {str(e)}")
        raise HTTPException(status_code=500, detail="Could not fetch history.")

@router.get("/history/{item_id}")
async def get_evaluation_detail(item_id: str, request: Request, current_user: dict = Depends(get_current_user)):
    db = request.app.mongodb
    uid = current_user.get("uid")
    try:
        obj_id = ObjectId(item_id)
        doc = await db["submissions"].find_one({"_id": obj_id, "user_id": uid})
        if not doc:
            doc = await db["terminal_evaluations"].find_one({"_id": obj_id, "user_id": uid})
        
        if not doc:
            raise HTTPException(status_code=404, detail="Evaluation not found")
        
        doc["id"] = str(doc.pop("_id"))
        return {"status": "success", "data": doc}
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid request")

@router.get("/clusters")
async def get_logic_clusters(request: Request, current_user: dict = Depends(get_current_user)):
    db = request.app.mongodb
    pipeline = [
        {"$match": {"metadata.status": "COMPLETED"}},
        {"$group": {
            "_id": { "$ifNull": ["$topology_hash", "legacy"] },
            "student_count": {"$sum": 1},
            "avg_score": {"$avg": "$metadata.score_percentage"},
            "sample_filename": {"$first": "$filename"}
        }},
        {"$project": {
            "id": {"$toString": "$_id"},
            "student_count": 1,
            "avg_score": {"$round": ["$avg_score", 1]},
            "sample_filename": 1
        }}
    ]
    clusters = await db["submissions"].aggregate(pipeline).to_list(100)
    return {"status": "success", "data": clusters}