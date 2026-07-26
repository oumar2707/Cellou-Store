from sqlalchemy import Column, Integer, String, ForeignKey, DateTime, func
from sqlalchemy.orm import relationship
from app.db.session import Base

class AuditLog(Base):
    __tablename__ = "audit_logs"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    user_name = Column(String, nullable=True)
    action = Column(String, nullable=False) # "CREATE", "UPDATE", "DELETE", "LOGIN", "BLOCK"
    target_type = Column(String, nullable=False) # "PRODUCT", "ORDER", "USER", "CUSTOMER"...
    target_id = Column(String, nullable=True)
    details = Column(String, nullable=True) # JSON or descriptive string
    created_at = Column(DateTime, server_default=func.now())

    # Relationships
    user = relationship("User")
