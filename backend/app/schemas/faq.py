from pydantic import BaseModel
from typing import Optional

class FAQItemBase(BaseModel):
    question: str
    answer: str
    category: str
    position: Optional[int] = 0
    is_active: Optional[bool] = True

class FAQItemCreate(FAQItemBase):
    pass

class FAQItemUpdate(BaseModel):
    question: Optional[str] = None
    answer: Optional[str] = None
    category: Optional[str] = None
    position: Optional[int] = None
    is_active: Optional[bool] = None

class FAQItemInDBBase(FAQItemBase):
    id: int

    class Config:
        from_attributes = True

class FAQItem(FAQItemInDBBase):
    pass
