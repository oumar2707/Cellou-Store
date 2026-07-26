from typing import Any, List
from fastapi import APIRouter, Depends, HTTPException, status, Response
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.models.category import Category
from app.schemas.category import Category as CategorySchema, CategoryCreate, CategoryUpdate, CategoryNode
from app.routers.deps import active_editor

router = APIRouter(prefix="/categories", tags=["categories"])

@router.get("/", response_model=List[CategorySchema])
def read_categories(
    db: Session = Depends(get_db),
    skip: int = 0,
    limit: int = 100
) -> Any:
    """
    Retrieve all categories (public).
    """
    categories = db.query(Category).offset(skip).limit(limit).all()
    return categories

@router.get("/tree", response_model=List[CategoryNode])
def read_category_tree(db: Session = Depends(get_db)) -> Any:
    """
    Retrieve categories in a hierarchical tree structure (public).
    """
    all_categories = db.query(Category).all()
    
    # Map by ID
    nodes = {cat.id: CategoryNode(
        id=cat.id,
        name=cat.name,
        slug=cat.slug,
        parent_id=cat.parent_id,
        image_url=cat.image_url,
        description=cat.description,
        subcategories=[]
    ) for cat in all_categories}
    
    roots = []
    for cat_id, node in nodes.items():
        if node.parent_id is None:
            roots.append(node)
        else:
            parent = nodes.get(node.parent_id)
            if parent:
                parent.subcategories.append(node)
                
    return roots

@router.post("/", response_model=CategorySchema, status_code=status.HTTP_201_CREATED)
def create_category(
    *,
    db: Session = Depends(get_db),
    category_in: CategoryCreate,
    current_user: Any = Depends(active_editor)
) -> Any:
    """
    Create new category (admin/editor).
    """
    existing = db.query(Category).filter(Category.slug == category_in.slug).first()
    if existing:
        raise HTTPException(
            status_code=400,
            detail="A category with this slug already exists.",
        )
    category = Category(**category_in.model_dump())
    db.add(category)
    db.commit()
    db.refresh(category)
    return category

@router.put("/{category_id}", response_model=CategorySchema)
def update_category(
    *,
    db: Session = Depends(get_db),
    category_id: int,
    category_in: CategoryUpdate,
    current_user: Any = Depends(active_editor)
) -> Any:
    """
    Update a category (admin/editor).
    """
    category = db.query(Category).filter(Category.id == category_id).first()
    if not category:
        raise HTTPException(
            status_code=404,
            detail="Category not found",
        )
    update_data = category_in.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(category, field, value)
    db.commit()
    db.refresh(category)
    return category

@router.delete("/{category_id}", status_code=status.HTTP_204_NO_CONTENT, response_class=Response)
def delete_category(
    *,
    db: Session = Depends(get_db),
    category_id: int,
    current_user: Any = Depends(active_editor)
):
    """
    Delete a category (admin/editor).
    """
    category = db.query(Category).filter(Category.id == category_id).first()
    if not category:
        raise HTTPException(
            status_code=404,
            detail="Category not found",
        )
    db.delete(category)
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)
