

from fastapi import APIRouter, Request, HTTPException, Query, Body, Depends
from typing import List, Optional
from app.api.v1.endpoints.auth import require_role
from datetime import datetime

router = APIRouter()

# --- 1. STATS: AGGREGATE COUNTS (New: High Performance) ---
@router.get("/stats")
async def get_challenge_stats(request: Request):
    """
    Returns counts for specific categories and difficulties.
    Scalability: Uses MongoDB aggregation to avoid loading full docs.
    """
    db = request.app.mongodb
    pipeline = [
        {
            "$facet": {
                "by_difficulty": [
                    {"$group": {"_id": "$difficulty", "count": {"$sum": 1}}}
                ],
                "by_category": [
                    # Normalizing to lowercase for consistent counting
                    {"$group": {"_id": {"$toLower": "$category"}, "count": {"$sum": 1}}}
                ],
                "total": [{"$count": "count"}]
            }
        }
    ]
    
    try:
        results = await db["terminal_challenges"].aggregate(pipeline).to_list(length=1)
        return results[0] if results else {}
    except Exception as e:
        raise HTTPException(status_code=500, detail="Stats aggregation failed.")

# --- 2. READ: GET ALL (Fixed 422 Error) ---
@router.get("/")
async def get_all_challenges(
    request: Request, 
    search: Optional[str] = "",
    skip: int = Query(0, ge=0),
    limit: int = Query(12, ge=1, le=5000) 
):
    db = request.app.mongodb
    

    query = {}
    if search:
        query = {
            "$or": [
                {"title": {"$regex": search, "$options": "i"}},
                {"category": {"$regex": search, "$options": "i"}},
                {"evaluation_keywords": {"$regex": search, "$options": "i"}},
                {"description": {"$regex": search, "$options": "i"}}
            ]
        }

    try:
        
        cursor = db["terminal_challenges"].find(query).sort("created_at", -1).skip(skip).limit(limit)
        challenges = await cursor.to_list(length=limit)
        for c in challenges:
            c["_id"] = str(c["_id"])
        return challenges
    except Exception as e:
        raise HTTPException(status_code=500, detail="Failed to retrieve challenges.")

# --- 3. READ: GET SINGLE ---
@router.get("/{challenge_id}")
async def get_challenge_by_id(request: Request, challenge_id: str):
    db = request.app.mongodb
    challenge = await db["terminal_challenges"].find_one({"challenge_id": challenge_id})
    if not challenge:
        raise HTTPException(status_code=404, detail="Logical objective not found.")
    challenge["_id"] = str(challenge["_id"])
    return challenge

# --- 4. CREATE: INITIALIZE CHALLENGE ---
@router.post("/")
async def create_challenge(
    request: Request, 
    payload: dict = Body(...), 
    user: dict = Depends(require_role(["admin"]))
):
    db = request.app.mongodb
    

    if isinstance(payload.get("evaluation_keywords"), str):
        payload["evaluation_keywords"] = [k.strip() for k in payload["evaluation_keywords"].split(",") if k.strip()]
    
    valid_cats = ["LeetCode", "Pseudocode", "Flowchart"]
    if payload.get("category") not in valid_cats:
 
        payload["category"] = payload.get("category", "LeetCode")

    if "challenge_id" not in payload or not payload["challenge_id"]:
        payload["challenge_id"] = f"LC_{payload['title'].upper().replace(' ', '-')}"

    payload["created_at"] = datetime.utcnow()
    
    await db["terminal_challenges"].insert_one(payload)
    return {"status": "success", "challenge_id": payload["challenge_id"]}

# --- 5. UPDATE: PATCH CHALLENGE ---
@router.patch("/{challenge_id}")
async def update_challenge(
    challenge_id: str,
    request: Request,
    payload: dict = Body(...),
    user: dict = Depends(require_role(["admin"]))
):
    db = request.app.mongodb
    
    if "evaluation_keywords" in payload and isinstance(payload["evaluation_keywords"], str):
        payload["evaluation_keywords"] = [k.strip() for k in payload["evaluation_keywords"].split(",") if k.strip()]

    payload.pop("_id", None)
    payload.pop("challenge_id", None)
    payload["updated_at"] = datetime.utcnow()

    result = await db["terminal_challenges"].update_one(
        {"challenge_id": challenge_id},
        {"$set": payload}
    )

    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Challenge node not found.")
    
    return {"status": "success", "message": f"Challenge {challenge_id} updated."}

# --- 6. DELETE: PURGE ---
@router.delete("/{challenge_id}")
async def delete_challenge(
    challenge_id: str,
    request: Request,
    user: dict = Depends(require_role(["admin"]))
):
    db = request.app.mongodb
    result = await db["terminal_challenges"].delete_one({"challenge_id": challenge_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Challenge not found.")
    return {"status": "success", "message": "Challenge purged."}


@router.get("/reports/distribution")
async def get_system_reports(request: Request):
    db = request.app.mongodb
    
    pipeline = [
        {
            "$facet": {
              
                "category_distribution": [
                    {"$group": {"_id": "$category", "count": {"$sum": 1}}},
                    {"$project": {"name": "$_id", "value": "$count", "_id": 0}}
                ],
            
                "difficulty_stats": [
                    {"$group": {"_id": "$difficulty", "count": {"$sum": 1}}},
                    {"$project": {"subject": "$_id", "A": "$count", "_id": 0}}
                ],
      
                "keyword_cloud": [
                    {"$unwind": "$evaluation_keywords"},
                    {"$group": {"_id": "$evaluation_keywords", "count": {"$sum": 1}}},
                    {"$sort": {"count": -1}},
                    {"$limit": 10},
                    {"$project": {"tag": "$_id", "count": "$count", "_id": 0}}
                ]
            }
        }
    ]
    
    try:
        results = await db["terminal_challenges"].aggregate(pipeline).to_list(length=1)
        return results[0]
    except Exception as e:
        raise HTTPException(status_code=500, detail="Reporting engine failure.")