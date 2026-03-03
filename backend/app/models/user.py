from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List
from datetime import datetime

class UserBase(BaseModel):
    email: EmailStr
    name: Optional[str] = "Anonymous User"
    picture: Optional[str] = None
    role: str = Field(default="student", description="Role: student, faculty, or admin")
    auth_provider: str = Field(..., description="e.g., 'google.com' or 'password'")

class UserCreate(UserBase):
    uid: str = Field(..., description="The unique Firebase UID")

class UserInDB(UserCreate):
    created_at: datetime = Field(default_factory=datetime.utcnow)
    last_login: datetime = Field(default_factory=datetime.utcnow)
    is_active: bool = True

    metadata: dict = {}

class UserUpdate(BaseModel):
    name: Optional[str] = None
    picture: Optional[str] = None
    role: Optional[str] = None
    last_login: datetime = Field(default_factory=datetime.utcnow)

class UserResponse(UserBase):
    uid: str
    created_at: datetime
    
    class Config:
        from_attributes = True