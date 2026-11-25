from typing import List, Optional
from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from jose import jwt, JWTError
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.security import ALGORITHM
from app.db.session import get_db
from app.models.user import User
from app.models.customer import Customer

oauth2_scheme = OAuth2PasswordBearer(tokenUrl=f"{settings.API_V1_STR}/auth/login")
optional_oauth2_scheme = OAuth2PasswordBearer(
    tokenUrl=f"{settings.API_V1_STR}/auth/login", auto_error=False
)

# Rôles du personnel (back-office). "customer" n'en fait pas partie.
STAFF_ROLES = {"super_admin", "admin", "gestionnaire", "editeur", "editor"}


def _user_from_token(db: Session, token: str) -> User:
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(token, settings.SECRET_KEY, algorithms=[ALGORITHM])
        # Refuse les jetons d'un autre usage (ex. vérification d'e-mail)
        if payload.get("type", "access") != "access":
            raise credentials_exception
        user_id = int(payload.get("sub"))
    except (JWTError, ValueError, TypeError):
        raise credentials_exception

    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise credentials_exception
    if not user.is_active:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Inactive user")
    return user


def get_current_user(
    db: Session = Depends(get_db), token: str = Depends(oauth2_scheme)
) -> User:
    return _user_from_token(db, token)


def get_optional_user(
    db: Session = Depends(get_db), token: Optional[str] = Depends(optional_oauth2_scheme)
) -> Optional[User]:
    """Utilisateur connecté si un jeton valide est fourni, sinon None (pas d'erreur)."""
    if not token:
        return None
    try:
        return _user_from_token(db, token)
    except HTTPException:
        return None


class RoleChecker:
    def __init__(self, allowed_roles: List[str]):
        self.allowed_roles = allowed_roles

    def __call__(self, current_user: User = Depends(get_current_user)) -> User:
        if current_user.role == "super_admin":
            return current_user
        if current_user.role not in self.allowed_roles:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="The user doesn't have enough privileges",
            )
        return current_user


def find_customer_for_user(db: Session, user: User, link: bool = True) -> Optional[Customer]:
    """
    Retrouve le profil client d'un utilisateur.
    Le rattachement par e-mail (profil créé lors d'une commande invité) n'est fait
    QUE si l'adresse e-mail du compte a été vérifiée : sinon n'importe qui pourrait
    s'inscrire avec l'e-mail d'un client et récupérer son historique.
    """
    customer = db.query(Customer).filter(Customer.user_id == user.id).first()
    if customer or not user.email_verified:
        return customer

    customer = db.query(Customer).filter(
        Customer.email == user.email, Customer.user_id.is_(None)
    ).first()
    if customer and link:
        customer.user_id = user.id
        db.commit()
        db.refresh(customer)
    return customer


def get_current_customer(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
) -> Customer:
    customer = find_customer_for_user(db, current_user)
    if not customer:
        # Un profil invité existe peut-être avec cet e-mail mais n'est pas encore
        # rattachable (e-mail non vérifié) : on ne peut pas réutiliser l'adresse.
        email_taken = db.query(Customer).filter(Customer.email == current_user.email).first()
        if email_taken:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Veuillez confirmer votre adresse e-mail pour accéder à votre espace client.",
            )
        customer = Customer(
            user_id=current_user.id,
            full_name=current_user.full_name,
            email=current_user.email
        )
        db.add(customer)
        try:
            db.commit()
            db.refresh(customer)
        except IntegrityError:
            # Requêtes simultanées (panier, favoris, profil chargés en même temps) :
            # une autre requête vient de créer le profil, on le récupère.
            db.rollback()
            customer = db.query(Customer).filter(Customer.user_id == current_user.id).first()
            if not customer:
                raise HTTPException(
                    status_code=status.HTTP_409_CONFLICT,
                    detail="Création du profil client en cours, veuillez réessayer.",
                )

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
