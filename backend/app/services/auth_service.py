from datetime import datetime
from app.models.user import UserInDB, UserCreate
from motor.motor_asyncio import AsyncIOMotorDatabase

async def sync_user_to_db(db: AsyncIOMotorDatabase, fb_user: dict):
    """
    Syncs a Firebase authenticated user with the MongoDB 'users' collection.
    Handles both Google and Email/Password registration.
    """
    uid = fb_user.get("uid")
    email = fb_user.get("email")
  
    existing_user = await db["users"].find_one({"uid": uid})
    
    if existing_user:
       
        await db["users"].update_one(
            {"uid": uid},
            {"$set": {"last_login": datetime.utcnow()}}
        )
        return existing_user

    provider = fb_user.get("firebase", {}).get("sign_in_provider", "password")

  
    new_user_data = UserInDB(
        uid=uid,
        email=email,
        name=fb_user.get("name", email.split('@')[0]),
        picture=fb_user.get("picture"),
        auth_provider=provider,
        role="student"  
    )

   
    user_dict = new_user_data.model_dump()
    await db["users"].insert_one(user_dict)
    
    return user_dict