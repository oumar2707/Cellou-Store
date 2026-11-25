from pydantic import BaseModel, field_validator
from app.core.sanitize import sanitize_html
from typing import Optional, List
from datetime import datetime

# Catégories du blog
class BlogCategoryBase(BaseModel):
    name: str
    slug: str

class BlogCategoryCreate(BlogCategoryBase):
    pass

class BlogCategoryUpdate(BaseModel):
    name: Optional[str] = None
    slug: Optional[str] = None

class BlogCategoryInDBBase(BlogCategoryBase):
    id: int

    class Config:
        from_attributes = True

class BlogCategory(BlogCategoryInDBBase):
    pass

# Articles du blog
class BlogPostBase(BaseModel):
    category_id: int
    title: str
    slug: str
    excerpt: Optional[str] = None
    content: str
    cover_image: Optional[str] = None
    is_published: Optional[bool] = False
    meta_title: Optional[str] = None
    meta_description: Optional[str] = None

    @field_validator("content", mode="after")
    @classmethod
    def _clean_content(cls, v):
        return sanitize_html(v)

class BlogPostCreate(BlogPostBase):
    pass

class BlogPostUpdate(BaseModel):
    category_id: Optional[int] = None
    title: Optional[str] = None
    slug: Optional[str] = None
    excerpt: Optional[str] = None
    content: Optional[str] = None
    cover_image: Optional[str] = None
    is_published: Optional[bool] = None
    meta_title: Optional[str] = None
    meta_description: Optional[str] = None

    @field_validator("content", mode="after")
    @classmethod
    def _clean_content(cls, v):
        return sanitize_html(v)

class BlogPostInDBBase(BlogPostBase):
    id: int
    author_id: Optional[int] = None
    published_at: Optional[datetime] = None

    class Config:
        from_attributes = True

class BlogPost(BlogPostInDBBase):
    category: Optional[BlogCategory] = None
    
    # Auteur simplifié (évite les imports circulaires)
    class SimpleAuthor(BaseModel):
        id: int
        full_name: str
        class Config:
            from_attributes = True
            
    author: Optional[SimpleAuthor] = None
