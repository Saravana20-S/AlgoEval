import asyncio
import os
from motor.motor_asyncio import AsyncIOMotorClient
from datetime import datetime
from dotenv import load_dotenv


load_dotenv()

async def create_admin():
    # 1. Pull the URI and DB Name from your .env
    
    mongo_uri = os.getenv("MONGO_DETAILS") 
    db_name = os.getenv("DATABASE_NAME", "algoeval_db") 

    if not mongo_uri:
        print("❌ ERROR: MONGO_URI not found in .env file")
        return

    client = AsyncIOMotorClient(mongo_uri)
    db = client[db_name]
    
    # 2. Define the Admin Document
  
    admin_user = {
        "uid": "grJQLrGWqoZTZj7UcFlNjbTpjVi2", 
        "email": "admin@algoeval.com",
        "role": "admin",
        "created_at": datetime.utcnow(),
        "updated_at": datetime.utcnow()
    }

    try:
        print(f"Connecting to database: {db_name}...")
        result = await db["users"].update_one(
            {"email": admin_user["email"]},
            {"$set": admin_user},
            upsert=True
        )
        
        if result.upserted_id or result.modified_count or result.matched_count:
            print(f"✅ SUCCESS: admin@algoeval.com is now live in {db_name}!")
        else:
            print("⚠️ Script ran but no changes were made. Check your filters in Compass.")
            
    except Exception as e:
        print(f"❌ DATABASE ERROR: {e}")
    finally:
        client.close()

if __name__ == "__main__":
    asyncio.run(create_admin())