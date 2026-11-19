from typing import Any, List, Optional
from fastapi import APIRouter, Depends, HTTPException, status, Response
from sqlalchemy.orm import Session
from datetime import datetime

from app.db.session import get_db
from app.models.blog import BlogCategory, BlogPost
from app.models.user import User
from app.schemas.blog import (
    BlogCategory as BlogCategorySchema, BlogCategoryCreate, BlogCategoryUpdate,
    BlogPost as BlogPostSchema, BlogPostCreate, BlogPostUpdate
)
from app.routers.deps import active_editor

router = APIRouter(prefix="/blog", tags=["blog"])

# --- BLOG CATEGORIES ---

@router.get("/categories", response_model=List[BlogCategorySchema])
def read_blog_categories(db: Session = Depends(get_db)) -> Any:
    """
    Retrieve all blog categories (public).
    """
    return db.query(BlogCategory).all()

@router.post("/categories", response_model=BlogCategorySchema, status_code=status.HTTP_201_CREATED)
def create_blog_category(
    *,
    db: Session = Depends(get_db),
    category_in: BlogCategoryCreate,
    current_user: Any = Depends(active_editor)
) -> Any:
    """
    Create a new blog category (admin/editor).
    """
    existing = db.query(BlogCategory).filter(BlogCategory.slug == category_in.slug).first()
    if existing:
        raise HTTPException(
            status_code=400,
            detail="A blog category with this slug already exists."
        )
    category = BlogCategory(**category_in.model_dump())
    db.add(category)
    db.commit()
    db.refresh(category)
    return category

# --- BLOG POSTS ---

@router.get("/posts", response_model=List[BlogPostSchema])
def read_blog_posts(
    db: Session = Depends(get_db),
    skip: int = 0,
    limit: int = 50,
    category_slug: Optional[str] = None
) -> Any:
    """
    Retrieve published blog posts (public).
    """
    query = db.query(BlogPost).filter(BlogPost.is_published == True)
    if category_slug:
        cat = db.query(BlogCategory).filter(BlogCategory.slug == category_slug).first()
        if cat:
            query = query.filter(BlogPost.category_id == cat.id)
            
    return query.order_by(BlogPost.published_at.desc()).offset(skip).limit(limit).all()

@router.get("/posts/all", response_model=List[BlogPostSchema])
def read_all_blog_posts(
    db: Session = Depends(get_db),
    current_user: Any = Depends(active_editor)
) -> Any:
    """
    Retrieve all blog posts (admin/editor).
    """
    return db.query(BlogPost).order_by(BlogPost.id.desc()).all()

@router.get("/posts/{slug}", response_model=BlogPostSchema)
def read_blog_post_by_slug(slug: str, db: Session = Depends(get_db)) -> Any:
    """
    Get published blog post details by slug (public).
    """
    post = db.query(BlogPost).filter(BlogPost.slug == slug, BlogPost.is_published == True).first()
    if not post:
        raise HTTPException(status_code=404, detail="Blog post not found")
    return post

@router.post("/posts", response_model=BlogPostSchema, status_code=status.HTTP_201_CREATED)
def create_blog_post(
    *,
    db: Session = Depends(get_db),
    post_in: BlogPostCreate,
    current_user: User = Depends(active_editor)
) -> Any:
    """
    Create a new blog post (admin/editor).
    """
    existing = db.query(BlogPost).filter(BlogPost.slug == post_in.slug).first()
    if existing:
        raise HTTPException(
            status_code=400,
            detail="A blog post with this slug already exists."
        )
        
    data = post_in.model_dump()
    data["author_id"] = current_user.id
    if data["is_published"]:
        data["published_at"] = datetime.now()
        
    post = BlogPost(**data)
    db.add(post)
    db.commit()
    db.refresh(post)
    return post

@router.put("/posts/{post_id}", response_model=BlogPostSchema)
def update_blog_post(
    *,
    db: Session = Depends(get_db),
    post_id: int,
    post_in: BlogPostUpdate,
    current_user: Any = Depends(active_editor)
) -> Any:
    """
    Update a blog post (admin/editor).
    """
    post = db.query(BlogPost).filter(BlogPost.id == post_id).first()
    if not post:
        raise HTTPException(status_code=404, detail="Blog post not found")
        
    update_data = post_in.model_dump(exclude_unset=True)

    if update_data.get("slug") and db.query(BlogPost).filter(
        BlogPost.slug == update_data["slug"], BlogPost.id != post_id
    ).first():
        raise HTTPException(status_code=400, detail="A blog post with this slug already exists.")
    
    # If publishing status changed, record timestamp
    if "is_published" in update_data:
        if update_data["is_published"] and not post.is_published:
            post.published_at = datetime.now()
            
    for field, value in update_data.items():
        setattr(post, field, value)
        
    db.commit()
    db.refresh(post)
    return post

@router.delete("/posts/{post_id}", status_code=status.HTTP_204_NO_CONTENT, response_class=Response)
def delete_blog_post(
    *,
    db: Session = Depends(get_db),
    post_id: int,
    current_user: Any = Depends(active_editor)
):
    """
    Delete a blog post (admin/editor).
    """
    post = db.query(BlogPost).filter(BlogPost.id == post_id).first()
    if not post:
        raise HTTPException(status_code=404, detail="Blog post not found")
    db.delete(post)
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)
