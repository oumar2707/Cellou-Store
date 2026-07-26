from typing import Any, List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.models.brand import Brand
from app.schemas.brand import BrandCreate, BrandUpdate, BrandOut
from app.routers.deps import active_editeur
from app.services.audit import log_action

router = APIRouter(prefix="/brands", tags=["brands"])

@router.get("/", response_model=List[BrandOut])
def list_brands(db: Session = Depends(get_db)) -> Any:
    """
    List all active and inactive brands.
    """
    return db.query(Brand).order_by(Brand.name.asc()).all()

@router.post("/", response_model=BrandOut)
def create_brand(
    brand_in: BrandCreate,
    db: Session = Depends(get_db),
    current_user: Any = Depends(active_editeur)
) -> Any:
    existing = db.query(Brand).filter(Brand.slug == brand_in.slug).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Une marque avec ce slug existe déjà."
        )
    
    brand = Brand(**brand_in.model_dump())
    db.add(brand)
    db.commit()
    db.refresh(brand)

    log_action(db, user=current_user, action="CREATE", target_type="BRAND", target_id=brand.id, details=f"Création de la marque '{brand.name}'")
    return brand

@router.put("/{brand_id}", response_model=BrandOut)
def update_brand(
    brand_id: int,
    brand_in: BrandUpdate,
    db: Session = Depends(get_db),
    current_user: Any = Depends(active_editeur)
) -> Any:
    brand = db.query(Brand).filter(Brand.id == brand_id).first()
    if not brand:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Marque non trouvée.")
    
    update_data = brand_in.model_dump(exclude_unset=True)
    for field, val in update_data.items():
        setattr(brand, field, val)

    db.commit()
    db.refresh(brand)

    log_action(db, user=current_user, action="UPDATE", target_type="BRAND", target_id=brand.id, details=f"Mise à jour de la marque '{brand.name}'")
    return brand

@router.delete("/{brand_id}")
def delete_brand(
    brand_id: int,
    db: Session = Depends(get_db),
    current_user: Any = Depends(active_editeur)
) -> Any:
    brand = db.query(Brand).filter(Brand.id == brand_id).first()
    if not brand:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Marque non trouvée.")
    
    brand_name = brand.name
    db.delete(brand)
    db.commit()

    log_action(db, user=current_user, action="DELETE", target_type="BRAND", target_id=brand_id, details=f"Suppression de la marque '{brand_name}'")
    return {"message": "Marque supprimée avec succès."}
