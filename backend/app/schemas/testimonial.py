from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime

class TestimonialBase(BaseModel):
    client_name: str
    client_photo: Optional[str] = None
    rating: int = Field(5, ge=1, le=5)
    comment: str
    is_approved: Optional[bool] = False

class TestimonialCreate(TestimonialBase):
    pass

class TestimonialUpdate(BaseModel):
    client_name: Optional[str] = None
    client_photo: Optional[str] = None
    rating: Optional[int] = None
    comment: Optional[str] = None
    is_approved: Optional[bool] = None

class TestimonialInDBBase(TestimonialBase):
    id: int
    created_at: datetime

    class Config:
        from_attributes = True

class Testimonial(TestimonialInDBBase):
    pass
