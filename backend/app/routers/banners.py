from datetime import datetime
from typing import Any, List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import or_
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.models.banner import Banner
from app.schemas.banner import BannerCreate, BannerUpdate, BannerOut
from app.routers.deps import active_editeur
from app.services.audit import log_action

router = APIRouter(prefix="/banners", tags=["banners"])

@router.get("/", response_model=List[BannerOut])
def list_active_banners(db: Session = Depends(get_db)) -> Any:
    """Bannières visibles sur le site (public) : actives et dans leur période de diffusion."""
    now = datetime.now()
    return (
        db.query(Banner)
        .filter(
            Banner.is_active == True,  # noqa: E712
            or_(Banner.start_date.is_(None), Banner.start_date <= now),
            or_(Banner.end_date.is_(None), Banner.end_date >= now),
        )
        .order_by(Banner.position.asc(), Banner.created_at.desc())
        .all()
    )


@router.get("/all", response_model=List[BannerOut])
def list_all_banners(
    db: Session = Depends(get_db),
    current_user: Any = Depends(active_editeur)
) -> Any:
    """Toutes les bannières, y compris inactives (back-office)."""
    return db.query(Banner).order_by(Banner.position.asc(), Banner.created_at.desc()).all()

@router.post("/", response_model=BannerOut)
def create_banner(
    banner_in: BannerCreate,
    db: Session = Depends(get_db),
    current_user: Any = Depends(active_editeur)
) -> Any:
    banner = Banner(**banner_in.model_dump())
    db.add(banner)
    db.commit()
    db.refresh(banner)

    log_action(db, user=current_user, action="CREATE", target_type="BANNER", target_id=banner.id, details=f"Création de la bannière '{banner.title}'")
    return banner

@router.put("/{banner_id}", response_model=BannerOut)
def update_banner(
    banner_id: int,
    banner_in: BannerUpdate,
    db: Session = Depends(get_db),
    current_user: Any = Depends(active_editeur)
) -> Any:
    banner = db.query(Banner).filter(Banner.id == banner_id).first()
    if not banner:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Bannière non trouvée.")

    update_data = banner_in.model_dump(exclude_unset=True)
    for field, val in update_data.items():
        setattr(banner, field, val)

    db.commit()
    db.refresh(banner)

    log_action(db, user=current_user, action="UPDATE", target_type="BANNER", target_id=banner.id, details=f"Mise à jour de la bannière '{banner.title}'")
    return banner

@router.delete("/{banner_id}")
def delete_banner(
    banner_id: int,
    db: Session = Depends(get_db),
    current_user: Any = Depends(active_editeur)
) -> Any:
    banner = db.query(Banner).filter(Banner.id == banner_id).first()
    if not banner:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Bannière non trouvée.")

    title = banner.title
    db.delete(banner)
    db.commit()

    log_action(db, user=current_user, action="DELETE", target_type="BANNER", target_id=banner_id, details=f"Suppression de la bannière '{title}'")
    return {"message": "Bannière supprimée avec succès."}
