from sqlalchemy import Column, Integer, String, Boolean
from app.db.session import Base

class FAQItem(Base):
    __tablename__ = "faq_items"

    id = Column(Integer, primary_key=True, index=True)
    question = Column(String, nullable=False)
    answer = Column(String, nullable=False)
    category = Column(String, nullable=False) # e.g., "Produits", "Services", "Général"
    position = Column(Integer, default=0)
    is_active = Column(Boolean, default=True)
