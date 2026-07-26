from sqlalchemy import Column, Integer, String, Boolean, ForeignKey, DateTime, func
from sqlalchemy.orm import relationship
from app.db.session import Base

class Review(Base):
    __tablename__ = "reviews"

    id = Column(Integer, primary_key=True, index=True)
    product_id = Column(Integer, ForeignKey("products.id", ondelete="CASCADE"), nullable=False)
    client_name = Column(String, nullable=False)
    rating = Column(Integer, nullable=False, default=5)
    comment = Column(String, nullable=False)
    is_approved = Column(Boolean, default=False)
    admin_reply = Column(String, nullable=True)
    created_at = Column(DateTime, server_default=func.now())

    # Relationships
    product = relationship("Product")
