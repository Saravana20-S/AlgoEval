from pydantic_settings import BaseSettings, SettingsConfigDict
from functools import lru_cache
from pydantic import Field

class Settings(BaseSettings):
    # --- App Settings ---
    PROJECT_NAME: str = "AlgoEval AI"
    API_V1_STR: str = "/api/v1"

    # --- Firebase Settings ---
    FIREBASE_SERVICE_ACCOUNT_PATH: str = "./firebase_credentials.json"

    # --- Database Settings ---
    # We use 'str' here to allow the complex mongodb+srv string
    MONGO_DETAILS: str 
    DATABASE_NAME: str = "algoeval_db"

    # --- AI Settings ---
    GEMINI_API_KEY: str

    # --- Security ---
    SECRET_KEY: str

    
    model_config = SettingsConfigDict(
        env_file=".env", 
        env_file_encoding="utf-8",
        case_sensitive=True,
        extra="ignore"  
    )

@lru_cache()
def get_settings():
    return Settings()

# Create a global instance for easy access
settings = get_settings()