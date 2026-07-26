from pydantic import BaseModel
from typing import Optional
from datetime import datetime

class PromotionBase(BaseModel):
    product_id: Optional[int] = None
    service_id: Optional[int] = None
    title: str
    description: Optional[str] = None
    discount_percent: Optional[float] = None
    discount_amount: Optional[float] = None
    start_date: Optional[datetime] = None
    end_date: Optional[datetime] = None
    banner_image: Optional[str] = None
    is_active: Optional[bool] = True

class PromotionCreate(PromotionBase):
    pass

class PromotionUpdate(BaseModel):
    product_id: Optional[int] = None
    service_id: Optional[int] = None
    title: Optional[str] = None
    description: Optional[str] = None
    discount_percent: Optional[float] = None
    discount_amount: Optional[float] = None
    start_date: Optional[datetime] = None
    end_date: Optional[datetime] = None
    banner_image: Optional[str] = None
    is_active: Optional[bool] = None

class PromotionInDBBase(PromotionBase):
    id: int

    class Config:
        from_attributes = True

class Promotion(PromotionInDBBase):
    pass
