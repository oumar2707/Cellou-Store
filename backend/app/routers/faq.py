from typing import Any, List
from fastapi import APIRouter, Depends, HTTPException, status, Response
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.models.faq import FAQItem
from app.schemas.faq import FAQItem as FAQItemSchema, FAQItemCreate, FAQItemUpdate
from app.routers.deps import active_editor

router = APIRouter(prefix="/faq", tags=["faq"])

@router.get("/", response_model=List[FAQItemSchema])
def read_faq_items(
    db: Session = Depends(get_db),
    active_only: bool = True
) -> Any:
    """
    Retrieve all FAQ items (public).
    """
    query = db.query(FAQItem)
    if active_only:
        query = query.filter(FAQItem.is_active == True)
    return query.order_by(FAQItem.position.asc()).all()

@router.post("/", response_model=FAQItemSchema, status_code=status.HTTP_201_CREATED)
def create_faq_item(
    *,
    db: Session = Depends(get_db),
    faq_in: FAQItemCreate,
    current_user: Any = Depends(active_editor)
) -> Any:
    """
    Create a new FAQ item (admin/editor).
    """
    faq_item = FAQItem(**faq_in.model_dump())
    db.add(faq_item)
    db.commit()
    db.refresh(faq_item)
    return faq_item

@router.put("/{faq_id}", response_model=FAQItemSchema)
def update_faq_item(
    *,
    db: Session = Depends(get_db),
    faq_id: int,
    faq_in: FAQItemUpdate,
    current_user: Any = Depends(active_editor)
) -> Any:
    """
    Update an FAQ item (admin/editor).
    """
    faq_item = db.query(FAQItem).filter(FAQItem.id == faq_id).first()
    if not faq_item:
        raise HTTPException(
            status_code=404,
            detail="FAQ item not found",
        )
    update_data = faq_in.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(faq_item, field, value)
    db.commit()
    db.refresh(faq_item)
    return faq_item

@router.delete("/{faq_id}", status_code=status.HTTP_204_NO_CONTENT, response_class=Response)
def delete_faq_item(
    *,
    db: Session = Depends(get_db),
    faq_id: int,
    current_user: Any = Depends(active_editor)
):
    """
    Delete an FAQ item (admin/editor).
    """
    faq_item = db.query(FAQItem).filter(FAQItem.id == faq_id).first()
    if not faq_item:
        raise HTTPException(
            status_code=404,
            detail="FAQ item not found",
        )
    db.delete(faq_item)
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)
