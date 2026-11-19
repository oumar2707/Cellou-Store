from typing import Any, List
from fastapi import APIRouter, Depends, HTTPException, status, Response
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.models.user import User
from app.schemas.user import User as UserSchema, UserCreate, UserUpdate
from app.routers.deps import active_super_admin
from app.core.security import get_password_hash

router = APIRouter(prefix="/users", tags=["users"])

@router.get("/", response_model=List[UserSchema])
def read_users(
    db: Session = Depends(get_db),
    skip: int = 0,
    limit: int = 100,
    current_user: Any = Depends(active_super_admin)
) -> Any:
    """
    Retrieve all users (super_admin only).
    """
    return db.query(User).offset(skip).limit(limit).all()

@router.post("/", response_model=UserSchema, status_code=status.HTTP_201_CREATED)
def create_user(
    *,
    db: Session = Depends(get_db),
    user_in: UserCreate,
    current_user: Any = Depends(active_super_admin)
) -> Any:
    """
    Create a new user account (super_admin only).
    """
    existing = db.query(User).filter(User.email == user_in.email.lower()).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="A user with this email already exists."
        )
        
    data = user_in.model_dump()
    data["email"] = data["email"].lower()
    # Hash password before storage
    data["hashed_password"] = get_password_hash(data.pop("password"))
    # Compte créé par un super admin : adresse considérée comme vérifiée
    data["email_verified"] = True
    
    user = User(**data)
    db.add(user)
    db.commit()
    db.refresh(user)
    return user

@router.put("/{user_id}", response_model=UserSchema)
def update_user(
    *,
    db: Session = Depends(get_db),
    user_id: int,
    user_in: UserUpdate,
    current_user: Any = Depends(active_super_admin)
) -> Any:
    """
    Update a user's details (super_admin only).
    """
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )
        
    data = user_in.model_dump(exclude_unset=True)
    if user.id == current_user.id and (
        data.get("is_active") is False or ("role" in data and data["role"] != "super_admin")
    ):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Vous ne pouvez pas désactiver ou rétrograder votre propre compte."
        )
    if "email" in data and data["email"]:
        data["email"] = data["email"].lower()
        other = db.query(User).filter(User.email == data["email"], User.id != user.id).first()
        if other:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="A user with this email already exists.")
    if "password" in data:
        data["hashed_password"] = get_password_hash(data.pop("password"))
        
    for field, value in data.items():
        setattr(user, field, value)
        
    db.commit()
    db.refresh(user)
    return user

@router.delete("/{user_id}", status_code=status.HTTP_204_NO_CONTENT, response_class=Response)
def delete_user(
    *,
    db: Session = Depends(get_db),
    user_id: int,
    current_user: Any = Depends(active_super_admin)
):
    """
    Delete a user account (super_admin only).
    """
    if current_user.id == user_id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Super admin cannot delete their own account."
        )
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )
    db.delete(user)
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)
