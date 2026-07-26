from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime

# Blog Category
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

# Blog Post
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

class BlogPostInDBBase(BlogPostBase):
    id: int
    author_id: Optional[int] = None
    published_at: Optional[datetime] = None

    class Config:
        from_attributes = True

class BlogPost(BlogPostInDBBase):
    category: Optional[BlogCategory] = None
    
    # Simple author representation to avoid circular imports
    class SimpleAuthor(BaseModel):
        id: int
        full_name: str
        email: str
        class Config:
            from_attributes = True
            
    author: Optional[SimpleAuthor] = None
