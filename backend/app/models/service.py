from sqlalchemy import Column, Integer, String, Float, Boolean
from sqlalchemy.orm import relationship
from app.db.session import Base

class Service(Base):
    __tablename__ = "services"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False, unique=True)
    slug = Column(String, nullable=False, unique=True, index=True)
    description = Column(String, nullable=True)
    icon = Column(String, nullable=True)  # Name of lucide-react icon (e.g., "wrench")
    price_from = Column(Float, nullable=True)
    duration_estimate = Column(String, nullable=True) # e.g., "2-4 heures"
    is_featured = Column(Boolean, default=False)
    is_active = Column(Boolean, default=True)

    # Relationships
    promotions = relationship("Promotion", back_populates="service")
    quote_requests = relationship("QuoteRequest", back_populates="service")
