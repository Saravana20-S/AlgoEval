




import os
import motor.motor_asyncio
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
from bson import ObjectId
from fastapi.encoders import ENCODERS_BY_TYPE

# Load environment variables first!
load_dotenv()

from app.core.config import get_settings
from app.api.v1.api import api_router

# Serialization for MongoDB ObjectIds to prevent JSON errors
ENCODERS_BY_TYPE[ObjectId] = str

settings = get_settings()
app = FastAPI(title=settings.PROJECT_NAME)

# CORS Setup for React Frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], 
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- MongoDB Atlas Connection Lifecycle ---
@app.on_event("startup")
async def startup_db_client():
    # Use MONGO_DETAILS from your .env as confirmed in the test script
    mongo_uri = os.getenv("MONGO_DETAILS")
    db_name = os.getenv("DATABASE_NAME", "algoeval_db")
    
    if not mongo_uri:
        print("❌ CRITICAL: MONGO_DETAILS not found in environment.")
        return

    # Initialize the Async Client
    app.mongodb_client = motor.motor_asyncio.AsyncIOMotorClient(mongo_uri)
    app.mongodb = app.mongodb_client[db_name]
    
    # Verify connection immediately
    try:
        await app.mongodb_client.admin.command('ping')
        print(f"✅ Successfully connected to MongoDB Atlas: {db_name}")
    except Exception as e:
        print(f"❌ MongoDB Connection Failed: {e}")

@app.on_event("shutdown")
async def shutdown_db_client():
    app.mongodb_client.close()
    print("Database connection closed.")

# Include the Central API Router
app.include_router(api_router, prefix=settings.API_V1_STR)

@app.get("/health")
async def health_check():
    return {
        "status": "healthy", 
        "project": settings.PROJECT_NAME,
        "database": os.getenv("DATABASE_NAME")
    }