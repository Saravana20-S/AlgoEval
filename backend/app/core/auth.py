

import firebase_admin
from firebase_admin import credentials, auth
from fastapi import HTTPException, Depends, status, Request
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
import logging
import time
import os

logger = logging.getLogger("uvicorn.error")

# --- INITIALIZATION ---
# Using an absolute or relative path check for reliability
cred_path = "firebase_credentials.json" 
if not firebase_admin._apps:
    try:
        if os.path.exists(cred_path):
            cred = credentials.Certificate(cred_path)
            firebase_admin.initialize_app(cred)
        else:
            logger.error(f"CRITICAL: Firebase credentials not found at {cred_path}")
    except Exception as e:
        logger.error(f"Firebase Initialization Error: {e}")

security = HTTPBearer()

async def get_current_user(
    request: Request, 
    res: HTTPAuthorizationCredentials = Depends(security)
):
    """
    ULTIMATE FIX FOR CLOCK SKEW:
    Uses a 4-attempt loop with increasing wait times to handle 'Token used too early'.
    This allows the local system to 'catch up' to the Firebase server clock.
    """
    token = res.credentials
    decoded_token = None

    # Step 1: Verify Token with High Resilience Clock Skew Handling
    for attempt in range(4):
        try:
            # check_revoked=False is preferred for performance in high-scale environments
            decoded_token = auth.verify_id_token(token, check_revoked=False)
            break 
        except Exception as e:
            error_msg = str(e)
            
            # If token is 'too early', the server clock is ahead of us.
            # We wait 1.5 seconds per attempt to ensure we cross the threshold.
            if "Token used too early" in error_msg and attempt < 3:
                wait_time = 1.5
                logger.warning(f"Clock skew detected (Attempt {attempt + 1}). Retrying in {wait_time}s...")
                time.sleep(wait_time) 
                continue
            else:
                logger.error(f"Auth Core Failure: {error_msg}")
                raise HTTPException(
                    status_code=status.HTTP_401_UNAUTHORIZED,
                    detail=f"Authentication failed: {error_msg}. Please check your system clock.",
                )

    # Step 2: Database Sync Logic (MongoDB)
    try:
        uid = decoded_token['uid']
        db = request.app.mongodb 
        
        # Check if user exists in our local CleanTrack database
        user = await db["users"].find_one({"uid": uid})
        
        if not user:
            # Logic for first-time login (New Operator)
            return {
                "uid": uid, 
                "email": decoded_token.get("email"), 
                "new_user": True,
                "role": "student" 
            }
            
        user["new_user"] = False
        return user

    except Exception as e:
        logger.error(f"Database Lookup Failure: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error during user verification."
        )

# --- ROLE PROTECTION FACTORY ---
def require_role(allowed_roles: list):
    """
    Enforces RBAC (Role Based Access Control).
    Ensures 'new_users' must complete their profile before accessing protected routes.
    """
    async def role_checker(current_user: dict = Depends(get_current_user)):
        # Block users who haven't completed the MongoDB sync
        if current_user.get("new_user"):
            raise HTTPException(
                status_code=403, 
                detail="Profile incomplete. Please sync your account."
            )
        
        # Check if the user's assigned role is in the allowed list
        if current_user.get("role") not in allowed_roles:
            logger.warning(f"Unauthorized Role Access Attempt: {current_user.get('uid')}")
            raise HTTPException(
                status_code=403, 
                detail="Permission denied: Insufficient role permissions."
            )
        return current_user
    return role_checker