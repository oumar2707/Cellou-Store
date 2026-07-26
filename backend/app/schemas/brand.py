from typing import Optional
from pydantic import BaseModel
from datetime import datetime

class BrandBase(BaseModel):
    name: str
    slug: str
    logo_url: Optional[str] = None
    description: Optional[str] = None
    is_active: bool = True

class BrandCreate(BrandBase):
    pass

class BrandUpdate(BaseModel):
    name: Optional[str] = None
    slug: Optional[str] = None
    logo_url: Optional[str] = None
    description: Optional[str] = None
    is_active: Optional[bool] = None

class BrandOut(BrandBase):
    id: int
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True
