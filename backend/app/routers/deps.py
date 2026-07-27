from typing import Generator, List
from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from jose import jwt, JWTError
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.security import ALGORITHM
from app.db.session import get_db
from app.models.user import User
from app.schemas.user import TokenPayload

oauth2_scheme = OAuth2PasswordBearer(
    tokenUrl=f"{settings.API_V1_STR}/auth/login"
)

def get_current_user(
    db: Session = Depends(get_db), token: str = Depends(oauth2_scheme)
) -> User:
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(
            token, settings.SECRET_KEY, algorithms=[ALGORITHM]
        )
        user_id: str = payload.get("sub")
        if user_id is None:
            raise credentials_exception
        token_data = TokenPayload(sub=int(user_id), role=payload.get("role"))
    except (JWTError, ValueError):
        raise credentials_exception
        
    user = db.query(User).filter(User.id == token_data.sub).first()
    if not user:
        raise credentials_exception
    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Inactive user"
        )
    return user

class RoleChecker:
    def __init__(self, allowed_roles: List[str]):
        self.allowed_roles = allowed_roles

    def __call__(self, current_user: User = Depends(get_current_user)) -> User:
        # super_admin has access to everything
        if current_user.role == "super_admin":
            return current_user
            
        if current_user.role not in self.allowed_roles:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="The user doesn't have enough privileges",
            )
        return current_user

from app.models.customer import Customer

def get_current_customer(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
) -> Customer:
    customer = db.query(Customer).filter(Customer.user_id == current_user.id).first()
    if not customer:
        customer = db.query(Customer).filter(Customer.email == current_user.email).first()
        if customer:
            customer.user_id = current_user.id
            db.commit()
            db.refresh(customer)
        else:
            customer = Customer(
                user_id=current_user.id,
                full_name=current_user.full_name,
                email=current_user.email
            )
            db.add(customer)
            db.commit()
            db.refresh(customer)
            
    if customer.is_blocked:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=f"Votre compte client a été suspendu. Motif: {customer.block_reason or 'Non spécifié'}"
        )
    return customer

# Role dependency shortcuts
active_editeur = RoleChecker(["editeur", "editor", "gestionnaire", "admin", "super_admin"])
active_editor = active_editeur
active_gestionnaire = RoleChecker(["gestionnaire", "admin", "super_admin"])
active_admin = RoleChecker(["admin", "super_admin"])
active_super_admin = RoleChecker(["super_admin"])
active_customer = RoleChecker(["customer", "admin", "super_admin"])

