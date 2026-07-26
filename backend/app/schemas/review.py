from typing import Optional
from pydantic import BaseModel
from datetime import datetime

class ReviewCreate(BaseModel):
    product_id: int
    client_name: str
    rating: int # 1 to 5
    comment: str

class ReviewStatusUpdate(BaseModel):
    is_approved: bool
    admin_reply: Optional[str] = None

class ReviewOut(BaseModel):
    id: int
    product_id: int
    product_name: Optional[str] = None
    client_name: str
    rating: int
    comment: str
    is_approved: bool
    admin_reply: Optional[str] = None
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True
