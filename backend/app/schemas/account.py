from pydantic import BaseModel, EmailStr
from typing import Optional, List
from datetime import datetime

# Register
class CustomerRegister(BaseModel):
    email: EmailStr
    password: str
    full_name: str
    phone: Optional[str] = None
    address: Optional[str] = None
    city: Optional[str] = "Conakry"

# Profile update
class CustomerProfileUpdate(BaseModel):
    full_name: Optional[str] = None
    phone: Optional[str] = None
    email: Optional[EmailStr] = None
    address: Optional[str] = None
    city: Optional[str] = None
    avatar_url: Optional[str] = None
    current_password: Optional[str] = None
    new_password: Optional[str] = None

class CustomerProfileOut(BaseModel):
    id: int
    user_id: Optional[int] = None
    full_name: str
    email: EmailStr
    phone: Optional[str] = None
    address: Optional[str] = None
    city: Optional[str] = None
    avatar_url: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True

# Customer Address
class CustomerAddressBase(BaseModel):
    title: str = "Domicile"
    full_name: str
    phone: str
    address: str
    city: str = "Conakry"
    is_default: bool = False

class CustomerAddressCreate(CustomerAddressBase):
    pass

class CustomerAddressUpdate(BaseModel):
    title: Optional[str] = None
    full_name: Optional[str] = None
    phone: Optional[str] = None
    address: Optional[str] = None
    city: Optional[str] = None
    is_default: Optional[bool] = None

class CustomerAddressOut(CustomerAddressBase):
    id: int
    customer_id: int
    created_at: datetime

    class Config:
        from_attributes = True

# Wishlist
class WishlistItemCreate(BaseModel):
    product_id: int

class WishlistItemOut(BaseModel):
    id: int
    customer_id: int
    product_id: int
    created_at: datetime
    product: Optional[dict] = None

    class Config:
        from_attributes = True

# Cart
class CartItemCreate(BaseModel):
    product_id: int
    variant_id: Optional[int] = None
    quantity: int = 1

class CartItemUpdate(BaseModel):
    quantity: int

class CartItemOut(BaseModel):
    id: int
    customer_id: int
    product_id: int
    variant_id: Optional[int] = None
    quantity: int
    product: Optional[dict] = None
    variant: Optional[dict] = None

    class Config:
        from_attributes = True

# Password Reset
class PasswordResetRequest(BaseModel):
    email: EmailStr

class PasswordResetConfirm(BaseModel):
    token: str
    new_password: str
