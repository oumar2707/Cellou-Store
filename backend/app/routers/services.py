from typing import Any, List, Optional
from fastapi import APIRouter, Depends, HTTPException, status, Response
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.models.service import Service
from app.schemas.service import Service as ServiceSchema, ServiceCreate, ServiceUpdate
from app.routers.deps import active_editor

router = APIRouter(prefix="/services", tags=["services"])

@router.get("/", response_model=List[ServiceSchema])
def read_services(
    db: Session = Depends(get_db),
    skip: int = 0,
    limit: int = 100,
    active_only: bool = True
) -> Any:
    """
    Liste des services (public).
    """
    query = db.query(Service)
    if active_only:
        query = query.filter(Service.is_active == True)
    services = query.offset(skip).limit(limit).all()
    return services

@router.get("/featured", response_model=List[ServiceSchema])
def read_featured_services(
    db: Session = Depends(get_db),
    limit: int = 6
) -> Any:
    """
    Services mis en avant (public).
    """
    return db.query(Service).filter(Service.is_active == True, Service.is_featured == True).limit(limit).all()

@router.get("/{slug}", response_model=ServiceSchema)
def read_service_by_slug(
    slug: str,
    db: Session = Depends(get_db)
) -> Any:
    """
    Détail d'un service (public).
    """
    service = db.query(Service).filter(Service.slug == slug).first()
    if not service:
        raise HTTPException(
            status_code=404,
            detail="Service introuvable.",
        )
    return service

@router.post("/", response_model=ServiceSchema, status_code=status.HTTP_201_CREATED)
def create_service(
    *,
    db: Session = Depends(get_db),
    service_in: ServiceCreate,
    current_user: Any = Depends(active_editor)
) -> Any:
    """
    Crée un service (équipe).
    """
    existing = db.query(Service).filter(Service.slug == service_in.slug).first()
    if existing:
        raise HTTPException(
            status_code=400,
            detail="Un service utilise déjà ce slug.",
        )
    service = Service(**service_in.model_dump())
    db.add(service)
    db.commit()
    db.refresh(service)
    return service

@router.put("/{service_id}", response_model=ServiceSchema)
def update_service(
    *,
    db: Session = Depends(get_db),
    service_id: int,
    service_in: ServiceUpdate,
    current_user: Any = Depends(active_editor)
) -> Any:
    """
    Met à jour un service (équipe).
    """
    service = db.query(Service).filter(Service.id == service_id).first()
    if not service:
        raise HTTPException(
            status_code=404,
            detail="Service introuvable.",
        )
    update_data = service_in.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(service, field, value)
    db.commit()
    db.refresh(service)
    return service

@router.delete("/{service_id}", status_code=status.HTTP_204_NO_CONTENT, response_class=Response)
def delete_service(
    *,
    db: Session = Depends(get_db),
    service_id: int,
    current_user: Any = Depends(active_editor)
):
    """
    Supprime un service (équipe).
    """
    service = db.query(Service).filter(Service.id == service_id).first()
    if not service:
        raise HTTPException(
            status_code=404,
            detail="Service introuvable.",
        )
    db.delete(service)
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)
