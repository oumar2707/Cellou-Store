from typing import Literal, Optional, List
from pydantic import BaseModel, EmailStr, Field
from datetime import datetime

OrderStatus = Literal["en_attente", "confirmee", "en_preparation", "expediee", "livree", "annulee"]
PaymentStatus = Literal["non_paye", "paye", "rembourse"]
PaymentMethod = Literal["especes", "orange_money", "mtn_money", "virement", "carte"]


class OrderItemCreate(BaseModel):
    """Seuls le produit, la variante et la quantité sont acceptés : le prix vient de la base."""
    product_id: int
    variant_id: Optional[int] = None
    quantity: int = Field(default=1, ge=1, le=100)


class OrderItemOut(BaseModel):
    id: int
    order_id: int
    product_id: Optional[int] = None
    variant_id: Optional[int] = None
    product_name: str
    unit_price: float
    quantity: int
    subtotal: float

    class Config:
        from_attributes = True


class OrderCreate(BaseModel):
    # Les champs de montant (total_amount, unit_price...) éventuellement envoyés
    # par le navigateur sont ignorés.
    customer_name: Optional[str] = Field(default=None, max_length=120)
    customer_email: Optional[EmailStr] = None
    customer_phone: Optional[str] = Field(default=None, max_length=30)
    shipping_address: Optional[str] = Field(default=None, max_length=500)
    payment_method: PaymentMethod = "especes"
    coupon_code: Optional[str] = Field(default=None, max_length=50)
    items: List[OrderItemCreate] = Field(min_length=1, max_length=50)


class OrderStatusUpdate(BaseModel):
    status: OrderStatus
    payment_status: Optional[PaymentStatus] = None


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
