from typing import Optional
from pydantic import BaseModel
from datetime import datetime

class CouponBase(BaseModel):
    code: str
    discount_type: str # "percent", "fixed"
    discount_value: float
    min_order_amount: Optional[float] = 0.0
    max_uses: Optional[int] = None
    current_uses: Optional[int] = 0
    start_date: Optional[datetime] = None
    end_date: Optional[datetime] = None
    is_active: bool = True

class CouponCreate(CouponBase):
    pass

class CouponUpdate(BaseModel):
    code: Optional[str] = None
    discount_type: Optional[str] = None
    discount_value: Optional[float] = None
    min_order_amount: Optional[float] = None
    max_uses: Optional[int] = None
    start_date: Optional[datetime] = None
    end_date: Optional[datetime] = None
    is_active: Optional[bool] = None

class CouponOut(CouponBase):
    id: int
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True
