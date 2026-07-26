from typing import Any, List
from fastapi import APIRouter, Depends, HTTPException, status, Response
from sqlalchemy.orm import Session
from datetime import datetime

from app.db.session import get_db
from app.models.promotion import Promotion
from app.schemas.promotion import Promotion as PromotionSchema, PromotionCreate, PromotionUpdate
from app.routers.deps import active_editor

router = APIRouter(prefix="/promotions", tags=["promotions"])

@router.get("/", response_model=List[PromotionSchema])
def read_promotions(
    db: Session = Depends(get_db),
    active_only: bool = True
) -> Any:
    """
    Retrieve all promotions.
    """
    query = db.query(Promotion)
    if active_only:
        now = datetime.now()
        query = query.filter(
            Promotion.is_active == True,
            (Promotion.start_date == None) | (Promotion.start_date <= now),
            (Promotion.end_date == None) | (Promotion.end_date >= now)
        )
    return query.all()

@router.post("/", response_model=PromotionSchema, status_code=status.HTTP_201_CREATED)
def create_promotion(
    *,
    db: Session = Depends(get_db),
    promotion_in: PromotionCreate,
    current_user: Any = Depends(active_editor)
) -> Any:
    """
    Create a new promotion (admin/editor).
    """
    promotion = Promotion(**promotion_in.model_dump())
    db.add(promotion)
    db.commit()
    db.refresh(promotion)
    return promotion

@router.put("/{promotion_id}", response_model=PromotionSchema)
def update_promotion(
    *,
    db: Session = Depends(get_db),
    promotion_id: int,
    promotion_in: PromotionUpdate,
    current_user: Any = Depends(active_editor)
) -> Any:
    """
    Update a promotion (admin/editor).
    """
    promotion = db.query(Promotion).filter(Promotion.id == promotion_id).first()
    if not promotion:
        raise HTTPException(
            status_code=404,
            detail="Promotion not found",
        )
    update_data = promotion_in.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(promotion, field, value)
    db.commit()
    db.refresh(promotion)
    return promotion

@router.delete("/{promotion_id}", status_code=status.HTTP_204_NO_CONTENT, response_class=Response)
def delete_promotion(
    *,
    db: Session = Depends(get_db),
    promotion_id: int,
    current_user: Any = Depends(active_editor)
):
    """
    Delete a promotion (admin/editor).
    """
    promotion = db.query(Promotion).filter(Promotion.id == promotion_id).first()
    if not promotion:
        raise HTTPException(
            status_code=404,
            detail="Promotion not found",
        )
    db.delete(promotion)
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)
