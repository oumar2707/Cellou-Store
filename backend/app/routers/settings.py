from typing import Any, Dict, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.models.setting import SiteSetting
from app.schemas.setting import SiteSetting as SiteSettingSchema, SiteSettingCreate, SiteSettingUpdate
from app.routers.deps import active_admin

router = APIRouter(prefix="/settings", tags=["settings"])

@router.get("/", response_model=Dict[str, Optional[str]])
def read_all_settings(db: Session = Depends(get_db)) -> Any:
    """
    Get all site settings as a key-value dictionary (public).
    """
    settings = db.query(SiteSetting).all()
    return {s.key: s.value for s in settings}

@router.put("/", response_model=Dict[str, Optional[str]])
def upsert_settings(
    *,
    db: Session = Depends(get_db),
    values: Dict[str, Optional[str]],
    current_user: Any = Depends(active_admin)
) -> Any:
    """
    Crée ou met à jour plusieurs paramètres d'un coup (formulaire admin).
    """
    if len(values) > 50:
        raise HTTPException(status_code=400, detail="Trop de paramètres envoyés.")
    for key, value in values.items():
        if not key or len(key) > 100 or not key.replace("_", "").isalnum():
            raise HTTPException(status_code=400, detail=f"Clé de paramètre invalide : {key!r}")
        if value is not None and len(value) > 2000:
            raise HTTPException(status_code=400, detail=f"Valeur trop longue pour {key}.")
        setting = db.query(SiteSetting).filter(SiteSetting.key == key).first()
        if setting:
            setting.value = value
        else:
            db.add(SiteSetting(key=key, value=value))
    db.commit()
    return {s.key: s.value for s in db.query(SiteSetting).all()}

@router.post("/", response_model=SiteSettingSchema, status_code=status.HTTP_201_CREATED)
def create_setting(
    *,
    db: Session = Depends(get_db),
    setting_in: SiteSettingCreate,
    current_user: Any = Depends(active_admin)
) -> Any:
    """
    Create a new site setting key (super_admin/admin).
    """
    existing = db.query(SiteSetting).filter(SiteSetting.key == setting_in.key).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Setting key already exists."
        )
    setting = SiteSetting(**setting_in.model_dump())
    db.add(setting)
    db.commit()
    db.refresh(setting)
    return setting

@router.put("/{key}", response_model=SiteSettingSchema)
def update_setting(
    *,
    db: Session = Depends(get_db),
    key: str,
    setting_in: SiteSettingUpdate,
    current_user: Any = Depends(active_admin)
) -> Any:
    """
    Update a site setting value (super_admin/admin).
    """
    setting = db.query(SiteSetting).filter(SiteSetting.key == key).first()
    if not setting:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Setting not found"
        )
    setting.value = setting_in.value
    db.commit()
    db.refresh(setting)
    return setting
