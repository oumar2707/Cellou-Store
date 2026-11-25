from typing import Any, List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.models.review import Review
from app.models.product import Product
from app.schemas.review import ReviewCreate, ReviewStatusUpdate, ReviewOut
from app.routers.deps import active_editeur
from app.services.audit import log_action
from app.core.rate_limit import public_form_limit

router = APIRouter(prefix="/reviews", tags=["reviews"])

@router.get("/", response_model=List[ReviewOut])
def list_reviews(
    db: Session = Depends(get_db),
    current_user: Any = Depends(active_editeur)
) -> Any:
    reviews = db.query(Review).order_by(Review.created_at.desc()).all()
    result = []
    for r in reviews:
        result.append({
            "id": r.id,
            "product_id": r.product_id,
            "product_name": r.product.name if r.product else "Produit inconnu",
            "client_name": r.client_name,
            "rating": r.rating,
            "comment": r.comment,
            "is_approved": r.is_approved,
            "admin_reply": r.admin_reply,
            "created_at": r.created_at
        })
    return result

@router.get("/product/{product_id}")
def list_product_reviews(product_id: int, db: Session = Depends(get_db)) -> Any:
    """Avis approuvés d'un produit (public), avec la note moyenne."""
    reviews = (
        db.query(Review)
        .filter(Review.product_id == product_id, Review.is_approved == True)  # noqa: E712
        .order_by(Review.created_at.desc())
        .limit(50)
        .all()
    )
    return [
        {
            "id": rv.id,
            "client_name": rv.client_name,
            "rating": rv.rating,
            "comment": rv.comment,
            "admin_reply": rv.admin_reply,
            "created_at": rv.created_at,
        }
        for rv in reviews
    ]

@router.post("/", response_model=ReviewOut, dependencies=[Depends(public_form_limit)])
def create_review(
    review_in: ReviewCreate,
    db: Session = Depends(get_db)
) -> Any:
    product = db.query(Product).filter(Product.id == review_in.product_id, Product.is_active == True).first()
    if not product:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Produit non trouvé.")

    review = Review(
        product_id=review_in.product_id,
        client_name=review_in.client_name,
        rating=review_in.rating,
        comment=review_in.comment,
        is_approved=False
    )
    db.add(review)
    db.commit()
    db.refresh(review)

    return {
        "id": review.id,
        "product_id": review.product_id,
        "product_name": product.name,
        "client_name": review.client_name,
        "rating": review.rating,
        "comment": review.comment,
        "is_approved": review.is_approved,
        "admin_reply": review.admin_reply,
        "created_at": review.created_at
    }

@router.put("/{review_id}/status", response_model=ReviewOut)
def update_review_status(
    review_id: int,
    status_in: ReviewStatusUpdate,
    db: Session = Depends(get_db),
    current_user: Any = Depends(active_editeur)
) -> Any:
    review = db.query(Review).filter(Review.id == review_id).first()
    if not review:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Avis non trouvé.")

    review.is_approved = status_in.is_approved
    if status_in.admin_reply is not None:
        review.admin_reply = status_in.admin_reply

    db.commit()
    db.refresh(review)

    action_name = "APPROVE" if status_in.is_approved else "REJECT"
    log_action(
        db,
        user=current_user,
        action=action_name,
        target_type="REVIEW",
        target_id=review.id,
        details=f"Modération avis de '{review.client_name}' -> Approuvé: {review.is_approved}"
    )

    return {
        "id": review.id,
        "product_id": review.product_id,
        "product_name": review.product.name if review.product else None,
        "client_name": review.client_name,
        "rating": review.rating,
        "comment": review.comment,
        "is_approved": review.is_approved,
        "admin_reply": review.admin_reply,
        "created_at": review.created_at
    }

@router.delete("/{review_id}")
def delete_review(
    review_id: int,
    db: Session = Depends(get_db),
    current_user: Any = Depends(active_editeur)
) -> Any:
    review = db.query(Review).filter(Review.id == review_id).first()
    if not review:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Avis non trouvé.")

    c_name = review.client_name
    db.delete(review)
    db.commit()

    log_action(db, user=current_user, action="DELETE", target_type="REVIEW", target_id=review_id, details=f"Suppression avis de '{c_name}'")
    return {"message": "Avis supprimé avec succès."}
