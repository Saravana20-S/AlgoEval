from fastapi import APIRouter, Depends, Request
from app.api.v1.endpoints.auth import get_current_user

router = APIRouter()

@router.get("/me")
async def get_my_profile(request: Request, user: dict = Depends(get_current_user)):
   
    if user.get("new_user"):
        return user 
    
    user["_id"] = str(user["_id"])
    return user

# @router.get("/me")
# async def get_my_profile(request: Request, decoded_token: dict = Depends(verify_firebase_token)):
#     # Use the UID from the verified token to find the user in MongoDB
#     uid = decoded_token.get("uid")
#     user = await request.app.mongodb["users"].find_one({"firebase_uid": uid})
    
#     if not user:
#         # If user isn't in Mongo yet, return token data as fallback
#         return {
#             "uid": uid,
#             "email": decoded_token.get("email"),
#             "role": "guest"
#         }
    
#     user["_id"] = str(user["_id"])
#     return user