from fastapi import APIRouter, Depends, HTTPException, Request
from app.core.auth import get_current_user
from app.services.lms.manager import LMSManager
from pydantic import BaseModel
from typing import Optional
from bson import ObjectId  # REQUIRED: To convert string ID to MongoDB BSON ID
from bson.errors import InvalidId
import logging

logger = logging.getLogger("uvicorn.error")

router = APIRouter()

class LMSGradePush(BaseModel):
    submission_id: str
    lms_user_id: str
    assignment_id: str
    callback_url: Optional[str] = None

@router.post("/push-grade")
async def push_grade_to_lms(
    data: LMSGradePush,
    request: Request,
    current_user: dict = Depends(get_current_user)
):
    """
    API for an LMS to request a grade transfer for a specific evaluation.
    Converts string IDs to ObjectIds and ensures data ownership.
    """
    db = request.app.mongodb
    user_id = current_user.get("uid")  # Get UID from verified Firebase Token

    # --- STEP 1: CONVERT STRING TO OBJECTID ---
    try:
        query_id = ObjectId(data.submission_id)
    except InvalidId:
        raise HTTPException(status_code=400, detail="Invalid submission_id format.")

    # --- STEP 2: FETCH FROM MONGODB (WITH SECURITY CHECK) ---
    # We look for the ID AND ensure it belongs to the authenticated user
    evaluation = await db["submissions"].find_one({
        "_id": query_id,
        "user_id": user_id
    })

    if not evaluation:
        # Debug log to help you see if it's an ID issue or a UserID issue
        logger.warning(f"Lookup failed for ID: {data.submission_id} and User: {user_id}")
        raise HTTPException(
            status_code=404, 
            detail="Evaluation result not found. Verify ID and User ownership."
        )

    # --- STEP 3: EXTRACT SCORE ---
    # Safe navigation through the document structure
    evaluation_data = evaluation.get("evaluation", {})
    score_summary = evaluation_data.get("score_summary", {})
    score = score_summary.get("percentage", 0)

    # --- STEP 4: PUSH TO EXTERNAL LMS ---
    success = await LMSManager.send_grade(
        callback_url=data.callback_url,
        score=score,
        lms_user_id=data.lms_user_id
    )

    if success:
        return {
            "status": "success", 
            "message": f"Grade of {score}% pushed successfully.",
            "meta": {
                "submission_id": data.submission_id,
                "lms_target": data.callback_url
            }
        }
    else:
        raise HTTPException(status_code=500, detail="LMS callback failed.")