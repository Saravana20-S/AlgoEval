from fastapi import APIRouter, Request, UploadFile, File, HTTPException
from bson import ObjectId
import re
from datetime import datetime

router = APIRouter()

def normalize_logic(raw_code: str) -> str:
    """
    Step 4: Enhanced Logic Normalization
    Cleans OCR artifacts and standardizes tokens for scalability.
    """
    # 1. Strip comments
    code = re.sub(r'//.*', '', raw_code)
    code = re.sub(r'/\*.*?\*/', '', code, flags=re.DOTALL)
    
    # 2. OCR artifact translation (Normalizing your specific noise)
    replacements = {
        r"<a,": "IF",
        r"ee:": "THEN",
        r"{»": "RESULT",
        r"nis even": "n % 2 == 0",
        r"nis odd": "n % 2 != 0"
    }
    
    for pattern, replacement in replacements.items():
        code = re.sub(pattern, replacement, code, flags=re.IGNORECASE)
        
   
    return " ".join(code.split())

@router.get("/all")
async def get_all_submissions(request: Request):
    db = request.app.mongodb
   
    cursor = db["submissions"].find().sort("timestamp", -1)
    raw_data = await cursor.to_list(1000)
    
    formatted_data = []
    for doc in raw_data:
      
        doc["_id"] = str(doc["_id"])
        
   
        if "evaluation" not in doc:
            doc["evaluation"] = {
                "score_summary": {"percentage": 0, "total": 0},
                "breakdown": [],
                "graph_metrics": {"node_count": 0, "edge_count": 0}
            }
        if "metadata" not in doc:
            doc["metadata"] = {"status": "PENDING", "pipeline_version": "V4_ASYNC"}
            
        formatted_data.append(doc)
        
    return formatted_data

@router.post("/submit-logic")
async def submit_logic(request: Request, file: UploadFile = File(...)):
    try:
        content = await file.read()
        raw_text = content.decode("utf-8")
        
      
        normalized = normalize_logic(raw_text)
        
      
        submission_data = {
            "user_id": "system_upload", 
            "email": "anonymous@algoeval.io", 
            "filename": file.filename,
            "timestamp": {"$date": datetime.utcnow().isoformat() + "Z"},
            "mime_type": file.content_type,
            "raw_content": raw_text,
            "normalized_logic": normalized,
            "metadata": {
                "pipeline_version": "V4_ASYNC_G3",
                "status": "COMPLETED", 
            },
            "evaluation": {
                "score_summary": {
                    "percentage": 0, 
                    "topology_match": 0
                },
                "breakdown": [], 
                "graph_metrics": {
                    "node_count": len(normalized.split("->")),
                    "edge_count": 0
                }
            },
            "ai_mentor_feedback": {
                "executive_summary": "Logic captured and normalized. Awaiting rubric evaluation.",
                "level_up_roadmap": ["Normalization step successful"],
                "interactive_challenge": "Ready for logic analysis."
            }
        }
        
        result = await request.app.mongodb["submissions"].insert_one(submission_data)
        return {"id": str(result.inserted_id), "status": "COMPLETED"}
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))