from fastapi import APIRouter, Request, HTTPException, Body
from datetime import datetime
from bson import ObjectId
from typing import List, Optional

router = APIRouter()

@router.get("/")
async def get_all_rubrics(request: Request):
    """Fetches all rubrics for the Rubric Architect."""
    db = request.app.mongodb
    
    cursor = db["rubrics"].find().sort("created_at", -1).limit(100)
    
    rubrics = []
    async for doc in cursor:
        doc["_id"] = str(doc["_id"])
       
        if "created_at" in doc and isinstance(doc["created_at"], datetime):
            doc["created_at"] = doc["created_at"].isoformat()
        rubrics.append(doc)
    return rubrics

@router.post("/")
async def create_rubric(request: Request, rubric_data: dict = Body(...)):
    """
    Saves a new rubric. 
    Includes structure for logic_normalization mapping.
    """
    db = request.app.mongodb

    required_fields = ["name", "criteria", "total_points"]
    if not all(field in rubric_data for field in required_fields):
        raise HTTPException(status_code=400, detail="Missing required rubric fields")

    rubric_doc = {
        "name": rubric_data.get("name"),
        "total_points": rubric_data.get("total_points"),
        "criteria": rubric_data.get("criteria"), 
        "tags": rubric_data.get("tags", ["logic", "flowchart"]),
        "created_at": datetime.utcnow(),
        "version": rubric_data.get("version", 1.0),
        "is_active": True
    }
    
    result = await db["rubrics"].insert_one(rubric_doc)
    return {"id": str(result.inserted_id), "status": "Rubric Published"}

@router.put("/{rubric_id}")
async def update_rubric(request: Request, rubric_id: str, update_data: dict):
    """Scalability: Allows updating rubrics without changing the ID."""
    db = request.app.mongodb
    try:
        await db["rubrics"].update_one(
            {"_id": ObjectId(rubric_id)},
            {"$set": {**update_data, "updated_at": datetime.utcnow()}}
        )
        return {"status": "Rubric Updated"}
    except Exception:
        raise HTTPException(status_code=404, detail="Rubric not found")

@router.delete("/{rubric_id}")
async def delete_rubric(request: Request, rubric_id: str):
    db = request.app.mongodb
    try:
        result = await db["rubrics"].delete_one({"_id": ObjectId(rubric_id)})
        if result.deleted_count == 0:
            raise HTTPException(status_code=404, detail="Rubric not found")
        return {"status": "deleted"}
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid Rubric ID")