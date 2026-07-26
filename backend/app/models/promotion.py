from sqlalchemy import Column, Integer, String, Float, Boolean, ForeignKey, DateTime
from sqlalchemy.orm import relationship
from app.db.session import Base

class Promotion(Base):
    __tablename__ = "promotions"

    id = Column(Integer, primary_key=True, index=True)
    product_id = Column(Integer, ForeignKey("products.id", ondelete="CASCADE"), nullable=True)
    service_id = Column(Integer, ForeignKey("services.id", ondelete="CASCADE"), nullable=True)
    title = Column(String, nullable=False)
    description = Column(String, nullable=True)
    discount_percent = Column(Float, nullable=True) # Percentage discount e.g., 10.0 for 10%
    discount_amount = Column(Float, nullable=True)  # Fixed discount amount e.g., 50000 GNF
    start_date = Column(DateTime, nullable=True)
    end_date = Column(DateTime, nullable=True)
    banner_image = Column(String, nullable=True)
    is_active = Column(Boolean, default=True)

    # Relationships
    product = relationship("Product", back_populates="promotions")
    service = relationship("Service", back_populates="promotions")
