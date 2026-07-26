from pydantic import BaseModel
from typing import Optional

class SiteSettingBase(BaseModel):
    key: str
    value: Optional[str] = None

class SiteSettingCreate(SiteSettingBase):
    pass

class SiteSettingUpdate(BaseModel):
    value: Optional[str] = None

class SiteSettingInDBBase(SiteSettingBase):
    id: int

    class Config:
        from_attributes = True

class SiteSetting(SiteSettingInDBBase):
    pass
