from typing import Optional
from pydantic import BaseModel
from datetime import datetime

class CustomerBase(BaseModel):
    full_name: str
    email: str
    phone: Optional[str] = None
    address: Optional[str] = None
    city: Optional[str] = "Conakry"
    is_blocked: bool = False
    block_reason: Optional[str] = None

class CustomerCreate(CustomerBase):
    pass

class CustomerBlockUpdate(BaseModel):
    is_blocked: bool
    block_reason: Optional[str] = None

class CustomerOut(CustomerBase):
    id: int
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None
    orders_count: Optional[int] = 0
    total_spent: Optional[float] = 0.0

    class Config:
        from_attributes = True
