from typing import Optional
from pydantic import BaseModel
from datetime import datetime

class StockAdjustmentCreate(BaseModel):
    product_id: int
    variant_id: Optional[int] = None
    change_type: str # "entry", "exit", "adjustment"
    quantity: int
    reason: Optional[str] = None

class StockMovementOut(BaseModel):
    id: int
    product_id: int
    product_name: Optional[str] = None
    variant_id: Optional[int] = None
    change_type: str
    quantity: int
    reason: Optional[str] = None
    user_name: Optional[str] = None
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True
