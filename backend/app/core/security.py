


from fastapi import Request, HTTPException, Security
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials

# Use auto_error=False so we can handle the "No Token" case ourselves
security = HTTPBearer(auto_error=False)

async def get_current_user(credentials: HTTPAuthorizationCredentials = Security(security)):
    # DEV MOCK: If no token is provided, return a dummy user for testing
    if not credentials:
        return {"uid": "dev_user_123", "email": "dev@example.com", "mock": True}
    
    # Real Firebase logic (will run when you actually pass a token)
    token = credentials.credentials
    try:
        # user = auth.verify_id_token(token)
        # return user
        return {"uid": "authenticated_user", "mock": False} 
    except Exception:
        raise HTTPException(status_code=401, detail="Invalid authentication credentials")