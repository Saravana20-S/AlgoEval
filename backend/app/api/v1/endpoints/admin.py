from fastapi import APIRouter, Depends, HTTPException, Request, Body, Query
from app.api.v1.endpoints.auth import require_role
from datetime import datetime
from bson import ObjectId
from typing import Optional

router = APIRouter()

# --- 1. DASHBOARD ANALYTICS ---

@router.get("/dashboard-stats")
async def get_dashboard_stats(request: Request, user: dict = Depends(require_role(["admin"]))):
    db = request.app.mongodb
    
    user_count = await db["users"].count_documents({})
    active_challenges = await db["terminal_challenges"].count_documents({})
    submission_count = await db["submissions"].count_documents({})
    
    cursor = db["submissions"].find().sort("timestamp", -1).limit(5)
    submissions = await cursor.to_list(length=5)
    
    activity_log = []
    for s in submissions:
        lab_name = s.get("challenge_name") or s.get("filename") or "System Lab"
        user_id = s.get("email") or s.get("user_id") or "Operator"

        
        # 1. Try metadata first (from JSON)
        final_score = s.get("metadata", {}).get("score_percentage")
        
        # 2. Try evaluation summary if metadata is missing
        if final_score is None:
            final_score = s.get("evaluation", {}).get("score_summary", {}).get("percentage")
            
        # 3. Try standard fields just in case
        if final_score is None:
            final_score = s.get("score") or s.get("final_score") or 0

        activity_log.append({
            "userName": str(user_id).split('@')[0].upper(),
            "challengeTitle": str(lab_name).upper(),
            "score": final_score,
            "timeAgo": "RECENT"
        })
    
    return {
        "stats": {
            "totalUsers": user_count,
            "activeChallenges": active_challenges,
            "totalSubmissions": submission_count,
            "systemAlerts": 0
        },
        "activity": activity_log
    }

# --- 2. USER MANAGEMENT (READ ALL) ---
@router.get("/users")
async def list_users(request: Request, current_user: dict = Depends(require_role(["admin"]))):
    db = request.app.mongodb

    users = await db["users"].find().to_list(length=100)
    
    for u in users:
        u["_id"] = str(u["_id"])
    return users

# --- 3. USER MANAGEMENT (UPDATE/PATCH) ---
@router.patch("/users/{uid}")
async def update_user(
    uid: str, 
    request: Request,
    payload: dict = Body(...),
    current_user: dict = Depends(require_role(["admin"]))
):
    db = request.app.mongodb
    payload.pop("_id", None)
    payload.pop("uid", None)
    payload["updated_at"] = datetime.utcnow()
    
    result = await db["users"].update_one(
        {"uid": uid},
        {"$set": payload}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="User not found")
    return {"status": "success", "message": f"Operator {uid} updated"}

# --- 4. ROLE MANAGEMENT (SPECIFIC) ---
@router.patch("/users/{uid}/role")
async def update_user_role(
    uid: str, 
    payload: dict, 
    request: Request,
    current_user: dict = Depends(require_role(["admin"]))
):
    new_role = payload.get("role")
    if new_role not in ["student", "faculty", "admin"]:
        raise HTTPException(status_code=400, detail="Invalid role type")
        
    db = request.app.mongodb
    result = await db["users"].update_one(
        {"uid": uid},
        {"$set": {"role": new_role, "updated_at": datetime.utcnow()}}
    )
    
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="User not found")
    return {"message": "Role updated"}

# --- 5. USER MANAGEMENT (DELETE) ---
@router.delete("/users/{uid}")
async def delete_user(
    uid: str, 
    request: Request,
    current_user: dict = Depends(require_role(["admin"]))
):
    db = request.app.mongodb
    result = await db["users"].delete_one({"uid": uid})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="User not found")
    return {"status": "success", "message": "Operator purged"}

# --- 6. SYSTEM SETTINGS (READ) ---
@router.get("/settings")
async def get_system_settings(request: Request, user: dict = Depends(require_role(["admin"]))):
    db = request.app.mongodb
    config = await db["system_config"].find_one({"type": "global_settings"})
    if not config:
        return {
            "mfa_enabled": False, 
            "api_logging": True, 
            "auto_scale": True, 
            "cache_mode": "standard", 
            "db_pool_size": 25
        }
    config["_id"] = str(config["_id"])
    return config

# --- 7. REPORTING & ANALYTICS ---
@router.get("/reports/distribution")
async def get_report_distribution(request: Request, user: dict = Depends(require_role(["admin"]))):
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
    
    results = await db["terminal_challenges"].aggregate(pipeline).to_list(length=1)
    report_data = results[0] if results else {}
    
    return {
        "category_distribution": report_data.get("category_distribution", []),
        "difficulty_stats": report_data.get("difficulty_stats", []),
        "keyword_cloud": report_data.get("keyword_cloud", [])
    }

# --- 8. SYSTEM SETTINGS (UPDATE) ---
@router.post("/settings/update")
async def update_system_settings(
    request: Request, 
    payload: dict = Body(...), 
    user: dict = Depends(require_role(["admin"]))
):
    db = request.app.mongodb
   
    payload.pop("_id", None)
  
    await db["system_config"].update_one(
        {"type": "global_settings"},
        {"$set": {**payload, "updated_at": datetime.utcnow()}},
        upsert=True
    )
    
   
    await db["system_logs"].insert_one({
        "action": "CONFIG_CHANGE",
        "details": payload,
        "admin": user.get("email"),
        "timestamp": datetime.utcnow()
    })
    
    return {"status": "success", "reflection": "GLOBAL_SYNC_COMPLETE"}
