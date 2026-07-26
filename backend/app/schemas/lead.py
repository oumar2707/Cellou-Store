from pydantic import BaseModel, EmailStr
from typing import Optional
from datetime import datetime

# Quote Request
class QuoteRequestBase(BaseModel):
    full_name: str
    phone: str
    email: EmailStr
    product_id: Optional[int] = None
    service_id: Optional[int] = None
    message: Optional[str] = None

class QuoteRequestCreate(QuoteRequestBase):
    recaptcha_token: Optional[str] = None  # Anti-spam token

class QuoteRequestUpdate(BaseModel):
    status: str  # e.g., "nouveau", "en_cours", "traité", "annulé"

class QuoteRequestInDBBase(QuoteRequestBase):
    id: int
    status: str
    created_at: datetime

    class Config:
        from_attributes = True

class QuoteRequest(QuoteRequestInDBBase):
    # We can embed nested details if present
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

# Contact Message
class ContactMessageBase(BaseModel):
    full_name: str
    email: EmailStr
    phone: Optional[str] = None
    subject: str
    message: str

class ContactMessageCreate(ContactMessageBase):
    recaptcha_token: Optional[str] = None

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

# Newsletter Subscriber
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
