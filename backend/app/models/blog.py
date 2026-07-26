from sqlalchemy import Column, Integer, String, Boolean, ForeignKey, DateTime, func
from sqlalchemy.orm import relationship
from app.db.session import Base

class BlogCategory(Base):
    __tablename__ = "blog_categories"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False, unique=True)
    slug = Column(String, nullable=False, unique=True, index=True)

    # Relationships
    posts = relationship("BlogPost", back_populates="category", cascade="all, delete-orphan")


class BlogPost(Base):
    __tablename__ = "blog_posts"

    id = Column(Integer, primary_key=True, index=True)
    category_id = Column(Integer, ForeignKey("blog_categories.id", ondelete="RESTRICT"), nullable=False)
    title = Column(String, nullable=False)
    slug = Column(String, nullable=False, unique=True, index=True)
    excerpt = Column(String, nullable=True)
    content = Column(String, nullable=False)  # Rich HTML/Markdown content
    cover_image = Column(String, nullable=True)
    author_id = Column(Integer, ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    is_published = Column(Boolean, default=False)
    published_at = Column(DateTime, nullable=True)
    meta_title = Column(String, nullable=True)
    meta_description = Column(String, nullable=True)

    # Relationships
    category = relationship("BlogCategory", back_populates="posts")
    author = relationship("User", back_populates="posts")
