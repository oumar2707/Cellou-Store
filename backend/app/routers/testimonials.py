from typing import Any, List
from fastapi import APIRouter, Depends, HTTPException, status, Response
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.models.testimonial import Testimonial
from app.schemas.testimonial import Testimonial as TestimonialSchema, TestimonialCreate, TestimonialUpdate
from app.routers.deps import active_editor
from app.core.rate_limit import public_form_limit

router = APIRouter(prefix="/testimonials", tags=["testimonials"])

@router.get("/", response_model=List[TestimonialSchema])
def read_approved_testimonials(
    db: Session = Depends(get_db),
    skip: int = 0,
    limit: int = 50
) -> Any:
    """
    Retrieve approved testimonials (public).
    """
    return db.query(Testimonial).filter(Testimonial.is_approved == True).order_by(Testimonial.created_at.desc()).offset(skip).limit(limit).all()

@router.get("/all", response_model=List[TestimonialSchema])
def read_all_testimonials(
    db: Session = Depends(get_db),
    current_user: Any = Depends(active_editor)
) -> Any:
    """
    Retrieve all testimonials including unapproved ones (admin/editor).
    """
    return db.query(Testimonial).order_by(Testimonial.created_at.desc()).all()

@router.post("/", response_model=TestimonialSchema, status_code=status.HTTP_201_CREATED,
             dependencies=[Depends(public_form_limit)])
def submit_testimonial(
    *,
    db: Session = Depends(get_db),
    testimonial_in: TestimonialCreate
) -> Any:
    """
    Submit a testimonial (public, pending approval).
    """
    # Enforce default unapproved state for public submissions
    data = testimonial_in.model_dump()
    data["is_approved"] = False
    
    testimonial = Testimonial(**data)
    db.add(testimonial)
    db.commit()
    db.refresh(testimonial)
    return testimonial

@router.put("/{testimonial_id}", response_model=TestimonialSchema)
def update_testimonial(
    *,
    db: Session = Depends(get_db),
    testimonial_id: int,
    testimonial_in: TestimonialUpdate,
    current_user: Any = Depends(active_editor)
) -> Any:
    """
    Moderate / update a testimonial (admin/editor).
    """
    testimonial = db.query(Testimonial).filter(Testimonial.id == testimonial_id).first()
    if not testimonial:
        raise HTTPException(
            status_code=404,
            detail="Testimonial not found",
        )
    update_data = testimonial_in.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(testimonial, field, value)
    db.commit()
    db.refresh(testimonial)
    return testimonial

@router.delete("/{testimonial_id}", status_code=status.HTTP_204_NO_CONTENT, response_class=Response)
def delete_testimonial(
    *,
    db: Session = Depends(get_db),
    testimonial_id: int,
    current_user: Any = Depends(active_editor)
):
    """
    Delete a testimonial (admin/editor).
    """
    testimonial = db.query(Testimonial).filter(Testimonial.id == testimonial_id).first()
    if not testimonial:
        raise HTTPException(
            status_code=404,
            detail="Testimonial not found",
        )
    db.delete(testimonial)
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)
