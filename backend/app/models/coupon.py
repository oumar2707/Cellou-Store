from sqlalchemy import Column, Integer, String, Float, Boolean, DateTime, func
from app.db.session import Base

class Coupon(Base):
    __tablename__ = "coupons"

    id = Column(Integer, primary_key=True, index=True)
    code = Column(String, nullable=False, unique=True, index=True)
    discount_type = Column(String, nullable=False, default="percent") # "percent", "fixed"
    discount_value = Column(Float, nullable=False)
    min_order_amount = Column(Float, default=0.0)
    start_date = Column(DateTime, nullable=True)
    end_date = Column(DateTime, nullable=True)
    max_uses = Column(Integer, nullable=True)
    current_uses = Column(Integer, default=0)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, server_default=func.now())
