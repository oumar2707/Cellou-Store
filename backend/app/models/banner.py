from sqlalchemy import Column, Integer, String, Boolean, DateTime, func
from app.db.session import Base

class Banner(Base):
    __tablename__ = "banners"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, nullable=False)
    image_url = Column(String, nullable=False)
    target_url = Column(String, nullable=True)
    position = Column(String, default="hero") # "hero", "sidebar", "footer_banner"
    start_date = Column(DateTime, nullable=True)
    end_date = Column(DateTime, nullable=True)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, server_default=func.now())
