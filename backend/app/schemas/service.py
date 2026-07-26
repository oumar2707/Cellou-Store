from pydantic import BaseModel
from typing import Optional

class ServiceBase(BaseModel):
    name: str
    slug: str
    description: Optional[str] = None
    icon: Optional[str] = None
    price_from: Optional[float] = None
    duration_estimate: Optional[str] = None
    is_featured: Optional[bool] = False
    is_active: Optional[bool] = True

class ServiceCreate(ServiceBase):
    pass

class ServiceUpdate(BaseModel):
    name: Optional[str] = None
    slug: Optional[str] = None
    description: Optional[str] = None
    icon: Optional[str] = None
    price_from: Optional[float] = None
    duration_estimate: Optional[str] = None
    is_featured: Optional[bool] = None
    is_active: Optional[bool] = None

class ServiceInDBBase(ServiceBase):
    id: int

    class Config:
        from_attributes = True

class Service(ServiceInDBBase):
    pass
