import asyncio
import os
from motor.motor_asyncio import AsyncIOMotorClient
from dotenv import load_dotenv

# Load settings from your .env file
load_dotenv()

async def verify_atlas_connection():
    # 1. Get credentials from your .env
    uri = os.getenv("MONGO_DETAILS")
    db_name = os.getenv("DATABASE_NAME", "algoeval_db")
    
    print(f"--- 🔍 Starting Database Diagnostic ---")
    print(f"Target Database: {db_name}")
    
    # Initialize Client
    client = AsyncIOMotorClient(uri)
    
    try:
        # Step 1: Network & Auth Ping
        # This checks if your IP is whitelisted and password is correct
        await client.admin.command('ping')
        print("✅ STEP 1: Connection Successful! (IP is Whitelisted)")

        # Step 2: List Database Names
        # This confirms you have 'Read' permissions
        dbs = await client.list_database_names()
        print(f"✅ STEP 2: Visible Databases: {dbs}")

        # Step 3: Write Test Data
        # MongoDB creates the DB/Collection ONLY when data is inserted
        db = client[db_name]
        test_collection = db["connection_test"]
        
        result = await test_collection.insert_one({
            "message": "Connection test successful!",
            "status": "active",
            "module": "FastAPI-Diagnostic"
        })
        
        print(f"✅ STEP 3: Data Written! Inserted ID: {result.inserted_id}")
        print(f"\n🚀 ALL SYSTEMS GO: Refresh your Atlas dashboard now.")
        print(f"Look for a collection named 'connection_test' inside '{db_name}'.")

    except Exception as e:
        print(f"\n❌ CONNECTION FAILED")
        print(f"Error Details: {str(e)}")
        print("\nPossible Fixes:")
        print("- Check if your IP is added to 'Network Access' in Atlas (0.0.0.0/0 for testing).")
        print("- Verify the password in your .env (ensure '@' or '#' are URL encoded).")
        print("- Ensure 'dnspython' is installed: pip install dnspython")

if __name__ == "__main__":
    asyncio.run(verify_atlas_connection())