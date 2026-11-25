from pydantic import BaseModel, EmailStr, Field
from typing import Optional
from datetime import datetime

# Demandes de devis
class QuoteRequestBase(BaseModel):
    full_name: str = Field(min_length=2, max_length=120)
    phone: str = Field(min_length=6, max_length=30)
    email: EmailStr
    product_id: Optional[int] = None
    service_id: Optional[int] = None
    message: Optional[str] = Field(default=None, max_length=5000)

class QuoteRequestCreate(QuoteRequestBase):
    recaptcha_token: Optional[str] = Field(default=None, max_length=4000)  # Anti-spam token

class QuoteRequestUpdate(BaseModel):
    status: str  # e.g., "nouveau", "en_cours", "traité", "annulé"

class QuoteRequestInDBBase(QuoteRequestBase):
    id: int
    status: str
    created_at: datetime

    class Config:
        from_attributes = True

class QuoteRequest(QuoteRequestInDBBase):
    # Produit ou service lié, s'il existe
    class SimpleProduct(BaseModel):
        id: int
        name: str
        price: float
        currency: str
        class Config:
            from_attributes = True

    class SimpleService(BaseModel):
        id: int
        name: str
        price_from: Optional[float] = None
        class Config:
            from_attributes = True

    product: Optional[SimpleProduct] = None
    service: Optional[SimpleService] = None

# Messages de contact
class ContactMessageBase(BaseModel):
    full_name: str = Field(min_length=2, max_length=120)
    email: EmailStr
    phone: Optional[str] = Field(default=None, max_length=30)
    subject: str = Field(min_length=2, max_length=200)
    message: str = Field(min_length=2, max_length=5000)

class ContactMessageCreate(ContactMessageBase):
    recaptcha_token: Optional[str] = Field(default=None, max_length=4000)

class ContactMessageUpdate(BaseModel):
    is_read: bool

class ContactMessageInDBBase(ContactMessageBase):
    id: int
    is_read: bool
    created_at: datetime

    class Config:
        from_attributes = True

class ContactMessage(ContactMessageInDBBase):
    pass

# Abonnés à la newsletter
class NewsletterSubscriberBase(BaseModel):
    email: EmailStr

class NewsletterSubscriberCreate(NewsletterSubscriberBase):
    pass

class NewsletterSubscriberInDBBase(NewsletterSubscriberBase):
    id: int
    subscribed_at: datetime
    is_active: bool

    class Config:
        from_attributes = True

class NewsletterSubscriber(NewsletterSubscriberInDBBase):
    pass
