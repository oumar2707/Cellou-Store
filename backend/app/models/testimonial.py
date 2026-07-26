from sqlalchemy import Column, Integer, String, Boolean, DateTime, func
from app.db.session import Base

class Testimonial(Base):
    __tablename__ = "testimonials"

    id = Column(Integer, primary_key=True, index=True)
    client_name = Column(String, nullable=False)
    client_photo = Column(String, nullable=True)
    rating = Column(Integer, nullable=False, default=5) # 1 to 5 stars
    comment = Column(String, nullable=False)
    is_approved = Column(Boolean, default=False)
    created_at = Column(DateTime, server_default=func.now())
