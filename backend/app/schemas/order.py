from typing import Optional, List
from pydantic import BaseModel
from datetime import datetime

class OrderItemBase(BaseModel):
    product_id: Optional[int] = None
    variant_id: Optional[int] = None
    product_name: str
    unit_price: float
    quantity: int = 1
    subtotal: float

class OrderItemCreate(OrderItemBase):
    pass

class OrderItemOut(OrderItemBase):
    id: int
    order_id: int

    class Config:
        from_attributes = True

class OrderCreate(BaseModel):
    customer_id: Optional[int] = None
    customer_name: Optional[str] = None
    customer_email: Optional[str] = None
    customer_phone: Optional[str] = None
    total_amount: float
    discount_amount: Optional[float] = 0.0
    status: Optional[str] = "en_attente"
    shipping_address: Optional[str] = None
    payment_method: Optional[str] = "especes"
    payment_status: Optional[str] = "non_paye"
    items: List[OrderItemCreate] = []

class OrderStatusUpdate(BaseModel):
    status: str
    payment_status: Optional[str] = None

class OrderOut(BaseModel):
    id: int
    order_number: str
    customer_id: Optional[int] = None
    total_amount: float
    discount_amount: float
    status: str
    shipping_address: Optional[str] = None
    payment_method: str
    payment_status: str
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None
    items: List[OrderItemOut] = []

    class Config:
        from_attributes = True
