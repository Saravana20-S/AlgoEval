
#working logic

from fastapi import APIRouter, HTTPException, Security, Depends, Request
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from datetime import datetime
import logging

# IMPORT: We pull the core logic from your core/auth.py
from app.core.auth import get_current_user

logger = logging.getLogger("uvicorn.error")
router = APIRouter()
security = HTTPBearer()

# --- THE ROLE PROTECTION HELPER ---

def require_role(allowed_roles: list):
    """
    Dependency factory to restrict access based on user role.
    Ensures that "new_user" records must sync before accessing protected routes.
    """
    async def role_checker(user: dict = Depends(get_current_user)):
       
        if user.get("new_user"):
            raise HTTPException(
                status_code=403, 
                detail="Account registration incomplete. Please sync your profile."
            )
      
        user_role = user.get("role", "student")
        if user_role not in allowed_roles:
            logger.warning(f"Unauthorized access attempt by {user.get('email')}")
            raise HTTPException(
                status_code=403, 
                detail=f"Access denied. Permissions required: {allowed_roles}"
            )
        return user
    return role_checker

@router.get("/me")
async def get_my_profile(user_info: dict = Depends(get_current_user)):
    """
    Verification endpoint for the frontend. 
    Handles the bridge between Firebase Auth and MongoDB User Profiles.
    """
    if user_info.get("new_user"):
        return {
            "uid": user_info.get("uid"),
            "email": user_info.get("email"),
            "role": None,
            "new_user": True,
            "name": "New User"
        }
    
    return {
        "uid": user_info.get("uid"),
        "email": user_info.get("email"),
        "role": user_info.get("role", "student"),
        "name": user_info.get("name", "Operator"),
        "new_user": False
    }

# --- THE SYNC ENDPOINT ---
@router.post("/sync")
async def sync_user_profile(
    request: Request, 
    payload: dict, 
    user_info: dict = Depends(get_current_user)
):
    """
    Permanent fix for user desync. 
    Ensures Firebase users are mapped to MongoDB roles.
    """
    db = request.app.mongodb
    uid = user_info.get("uid")
    email = user_info.get("email")
    
    role = payload.get("role", "student")
    intent = payload.get("intent") 

    existing_user = await db["users"].find_one({"uid": uid})

    if intent == "signup" and existing_user:
        raise HTTPException(status_code=400, detail="Account already exists. Please login.")

    final_role = existing_user.get("role") if existing_user else role

    user_doc = {
        "uid": uid,
        "email": email,
        "role": final_role,
        "updated_at": datetime.utcnow()
    }

    await db["users"].update_one(
        {"uid": uid},
        {
            "$set": user_doc, 
            "$setOnInsert": {"created_at": datetime.utcnow()}
        },
        upsert=True
    )

    return {
        "status": "success", 
        "role": user_doc["role"],
        "email": user_doc["email"] 
    }



