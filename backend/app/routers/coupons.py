from typing import Any, List
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.models.coupon import Coupon
from app.schemas.coupon import CouponCreate, CouponUpdate, CouponOut
from app.routers.deps import active_editeur
from app.services.audit import log_action
from app.services.pricing import find_valid_coupon, compute_discount
from app.core.rate_limit import chat_limit

router = APIRouter(prefix="/coupons", tags=["coupons"])

@router.get("/", response_model=List[CouponOut])
def list_coupons(
    db: Session = Depends(get_db),
    current_user: Any = Depends(active_editeur)
) -> Any:
    return db.query(Coupon).order_by(Coupon.created_at.desc()).all()

@router.get("/validate", dependencies=[Depends(chat_limit)])
def validate_coupon(
    code: str = Query(..., min_length=1, max_length=50),
    amount: float = Query(0, ge=0),
    db: Session = Depends(get_db),
) -> Any:
    """
    Vérifie un code promo (public). La remise réelle est recalculée côté serveur
    lors de la création de la commande.
    """
    coupon = find_valid_coupon(db, code, amount)
    return {
        "code": coupon.code,
        "discount_type": coupon.discount_type,
        "discount_value": coupon.discount_value,
        "min_order_amount": coupon.min_order_amount or 0,
        "discount_amount": compute_discount(coupon, amount),
    }

@router.post("/", response_model=CouponOut)
def create_coupon(
    coupon_in: CouponCreate,
    db: Session = Depends(get_db),
    current_user: Any = Depends(active_editeur)
) -> Any:
    existing = db.query(Coupon).filter(Coupon.code == coupon_in.code.upper()).first()
    if existing:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Ce code promo existe déjà.")
    
    data = coupon_in.model_dump()
    data["code"] = data["code"].upper()
    coupon = Coupon(**data)
    db.add(coupon)
    db.commit()
    db.refresh(coupon)

    log_action(db, user=current_user, action="CREATE", target_type="COUPON", target_id=coupon.id, details=f"Création du coupon '{coupon.code}'")
    return coupon

@router.put("/{coupon_id}", response_model=CouponOut)
def update_coupon(
    coupon_id: int,
    coupon_in: CouponUpdate,
    db: Session = Depends(get_db),
    current_user: Any = Depends(active_editeur)
) -> Any:
    coupon = db.query(Coupon).filter(Coupon.id == coupon_id).first()
    if not coupon:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Coupon non trouvé.")
    
    update_data = coupon_in.model_dump(exclude_unset=True)
    if update_data.get("code"):
        update_data["code"] = update_data["code"].upper()
        clash = db.query(Coupon).filter(Coupon.code == update_data["code"], Coupon.id != coupon_id).first()
        if clash:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Ce code promo existe déjà.")

    for field, val in update_data.items():
        setattr(coupon, field, val)

    if coupon.discount_type == "percent" and (coupon.discount_value or 0) > 100:
        db.rollback()
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST,
                            detail="Une remise en pourcentage ne peut pas dépasser 100 %.")

    db.commit()
    db.refresh(coupon)

    log_action(db, user=current_user, action="UPDATE", target_type="COUPON", target_id=coupon.id, details=f"Mise à jour du coupon '{coupon.code}'")
    return coupon

@router.delete("/{coupon_id}")
def delete_coupon(
    coupon_id: int,
    db: Session = Depends(get_db),
    current_user: Any = Depends(active_editeur)
) -> Any:
    coupon = db.query(Coupon).filter(Coupon.id == coupon_id).first()
    if not coupon:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Coupon non trouvé.")
    
    code = coupon.code
    db.delete(coupon)
    db.commit()

    log_action(db, user=current_user, action="DELETE", target_type="COUPON", target_id=coupon_id, details=f"Suppression du coupon '{code}'")
    return {"message": "Coupon supprimé avec succès."}
