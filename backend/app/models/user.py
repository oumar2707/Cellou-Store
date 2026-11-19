from sqlalchemy import Column, Integer, String, Boolean, DateTime, func, false
from sqlalchemy.orm import relationship
from app.db.session import Base

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, nullable=False, unique=True, index=True)
    hashed_password = Column(String, nullable=False)
    full_name = Column(String, nullable=False)
    role = Column(String, nullable=False, default="editor") # "super_admin", "admin", "editor"
    is_active = Column(Boolean, default=True)
    email_verified = Column(Boolean, nullable=False, default=False, server_default=false())
    last_login = Column(DateTime, nullable=True)
    created_at = Column(DateTime, server_default=func.now())

    # Relationships
    posts = relationship("BlogPost", back_populates="author")
    customer_profile = relationship("Customer", back_populates="user", uselist=False)

