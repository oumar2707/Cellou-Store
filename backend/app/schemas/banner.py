from typing import Optional
from pydantic import BaseModel
from datetime import datetime

class BannerBase(BaseModel):
    title: str
    image_url: str
    target_url: Optional[str] = None
    position: Optional[str] = "hero"
    start_date: Optional[datetime] = None
    end_date: Optional[datetime] = None
    is_active: bool = True

class BannerCreate(BannerBase):
    pass

class BannerUpdate(BaseModel):
    title: Optional[str] = None
    image_url: Optional[str] = None
    target_url: Optional[str] = None
    position: Optional[str] = None
    start_date: Optional[datetime] = None
    end_date: Optional[datetime] = None
    is_active: Optional[bool] = None

class BannerOut(BannerBase):
    id: int
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True
