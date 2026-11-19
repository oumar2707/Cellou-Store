from typing import Optional
from pydantic import BaseModel, Field
from datetime import datetime

class ReviewCreate(BaseModel):
    product_id: int
    client_name: str = Field(min_length=2, max_length=100)
    rating: int = Field(ge=1, le=5)
    comment: str = Field(min_length=2, max_length=2000)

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
