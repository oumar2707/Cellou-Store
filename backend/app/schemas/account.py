from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List
from datetime import datetime

# Inscription
Password = Field(min_length=8, max_length=128)

class CustomerRegister(BaseModel):
    email: EmailStr
    password: str = Password
    full_name: str = Field(min_length=2, max_length=120)
    phone: Optional[str] = Field(default=None, max_length=30)
    address: Optional[str] = Field(default=None, max_length=300)
    city: Optional[str] = Field(default="Labé", max_length=80)

# Mise à jour du profil
class CustomerProfileUpdate(BaseModel):
    full_name: Optional[str] = Field(default=None, min_length=2, max_length=120)
    phone: Optional[str] = Field(default=None, max_length=30)
    email: Optional[EmailStr] = None
    address: Optional[str] = Field(default=None, max_length=300)
    city: Optional[str] = Field(default=None, max_length=80)
    avatar_url: Optional[str] = Field(default=None, max_length=500)
    current_password: Optional[str] = None
    new_password: Optional[str] = Field(default=None, min_length=8, max_length=128)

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

# Adresses du client
class CustomerAddressBase(BaseModel):
    title: str = "Domicile"
    full_name: str
    phone: str
    address: str
    city: str = "Labé"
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

# Favoris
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

# Panier
class CartItemCreate(BaseModel):
    product_id: int
    variant_id: Optional[int] = None
    quantity: int = Field(default=1, ge=1, le=100)

class CartItemUpdate(BaseModel):
    quantity: int = Field(ge=0, le=100)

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

# Réinitialisation du mot de passe
class PasswordResetRequest(BaseModel):
    email: EmailStr

class PasswordResetConfirm(BaseModel):
    token: str = Field(min_length=10, max_length=200)
    new_password: str = Password

class EmailVerifyConfirm(BaseModel):
    token: str = Field(min_length=10, max_length=1000)
