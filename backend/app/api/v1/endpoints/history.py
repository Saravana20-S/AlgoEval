from fastapi import APIRouter, Depends, HTTPException, Request
from app.core.auth import get_current_user
from bson import ObjectId
import logging

# Set up logging
logger = logging.getLogger("uvicorn.error")

router = APIRouter()

@router.get("/")
async def get_user_history(
    request: Request, # Access the shared DB initialized in main.py
    current_user: dict = Depends(get_current_user)
):
    """
    Retrieve all past evaluations for the authenticated user.
    Uses the Firebase UID to filter results from MongoDB Atlas.
    """
    try:
        user_id = current_user.get("uid")
        
        # Access the 'submissions' collection via the app state
        db = request.app.mongodb
        submissions_col = db["submissions"]
        
        # Query: Sort by timestamp descending (newest first)
        cursor = submissions_col.find({"user_id": user_id}).sort("timestamp", -1)
        
        history = []
        async for doc in cursor:
            # Convert the BSON ObjectId to string for JSON serialization
            doc["id"] = str(doc["_id"])
            del doc["_id"]
            history.append(doc)
            
        return {
            "status": "success",
            "count": len(history),
            "data": history
        }

    except Exception as e:
        logger.error(f"History Retrieval Error: {str(e)}")
        raise HTTPException(status_code=500, detail="Could not retrieve history from database.")
# ... (existing imports)


@router.get("/{submission_id}") # Changed from "/history/{submission_id}"
async def get_single_submission(
    submission_id: str, 
    request: Request,
    current_user: dict = Depends(get_current_user)
):
    """
    Retrieve a specific evaluation detail by its MongoDB ID.
    Path: GET /api/v1/history/{submission_id}
    """
    try:
        user_id = current_user.get("uid")
        db = request.app.mongodb
        
        doc = await db["submissions"].find_one({
            "_id": ObjectId(submission_id), 
            "user_id": user_id
        })
        
        if not doc:
            raise HTTPException(status_code=404, detail="Submission not found.")

        doc["id"] = str(doc["_id"])
        del doc["_id"]
        
        # Ensure timestamp is string for JSON
        if "timestamp" in doc and not isinstance(doc["timestamp"], str):
            doc["timestamp"] = doc["timestamp"].isoformat()
            
        return {"status": "success", "data": doc}
        
    except Exception as e:
        if isinstance(e, HTTPException): raise e
        logger.error(f"Single History Error: {str(e)}")
        raise HTTPException(status_code=400, detail="Invalid submission ID format.")