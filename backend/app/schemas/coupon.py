from typing import Literal, Optional
from pydantic import BaseModel, Field, model_validator
from datetime import datetime

DiscountType = Literal["percent", "fixed"]


def _check_percent(discount_type, discount_value):
    if discount_type == "percent" and discount_value is not None and discount_value > 100:
        raise ValueError("Une remise en pourcentage ne peut pas dépasser 100 %.")


class CouponBase(BaseModel):
    code: str = Field(min_length=2, max_length=50)
    discount_type: DiscountType
    discount_value: float = Field(gt=0)
    min_order_amount: Optional[float] = Field(default=0.0, ge=0)
    max_uses: Optional[int] = Field(default=None, ge=1)
    current_uses: Optional[int] = Field(default=0, ge=0)
    start_date: Optional[datetime] = None
    end_date: Optional[datetime] = None
    is_active: bool = True

    @model_validator(mode="after")
    def _validate(self):
        _check_percent(self.discount_type, self.discount_value)
        return self


class CouponCreate(CouponBase):
    pass


class CouponUpdate(BaseModel):
    code: Optional[str] = Field(default=None, min_length=2, max_length=50)
    discount_type: Optional[DiscountType] = None
    discount_value: Optional[float] = Field(default=None, gt=0)
    min_order_amount: Optional[float] = Field(default=None, ge=0)
    max_uses: Optional[int] = Field(default=None, ge=1)
    start_date: Optional[datetime] = None
    end_date: Optional[datetime] = None
    is_active: Optional[bool] = None

    @model_validator(mode="after")
    def _validate(self):
        _check_percent(self.discount_type, self.discount_value)
        return self


class CouponOut(BaseModel):
    id: int
    code: str
    discount_type: str
    discount_value: float
    min_order_amount: Optional[float] = 0.0
    max_uses: Optional[int] = None
    current_uses: Optional[int] = 0
    start_date: Optional[datetime] = None
    end_date: Optional[datetime] = None
    is_active: bool = True
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True
