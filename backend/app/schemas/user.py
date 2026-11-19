from pydantic import BaseModel, EmailStr, Field
from typing import Literal, Optional
from datetime import datetime

Role = Literal["super_admin", "admin", "gestionnaire", "editeur", "editor", "customer"]

class UserBase(BaseModel):
    email: EmailStr
    full_name: str
    role: Role = "editor"
    is_active: bool = True

class UserCreate(UserBase):
    password: str = Field(min_length=8, max_length=128)

class UserUpdate(BaseModel):
    email: Optional[EmailStr] = None
    full_name: Optional[str] = None
    password: Optional[str] = Field(default=None, min_length=8, max_length=128)
    role: Optional[Role] = None
    is_active: Optional[bool] = None

class UserInDBBase(UserBase):
    id: int
    role: str
    email_verified: Optional[bool] = None
    created_at: datetime
    last_login: Optional[datetime] = None

    class Config:
        from_attributes = True

class User(UserInDBBase):
    pass

class Token(BaseModel):
    access_token: str
    token_type: str
    role: str
    full_name: str

class TokenPayload(BaseModel):
    sub: Optional[int] = None
    role: Optional[str] = None
