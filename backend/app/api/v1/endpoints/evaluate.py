from fastapi import APIRouter, Depends
from app.api.auth import get_current_user
from app.core.database import db # Your MongoDB instance

router = APIRouter()

@router.get("/history")
async def get_user_history(uid: str = Depends(get_current_user)):
    # Query MongoDB for documents where owner_id matches the Firebase UID
    cursor = db.evaluations.find({"owner_id": uid}).sort("timestamp", -1)
    history = []
    async for doc in cursor:
        doc["_id"] = str(doc["_id"]) # Convert ObjectId to string for JSON
        history.append(doc)
    return history