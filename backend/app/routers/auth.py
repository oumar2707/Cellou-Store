import secrets
from datetime import datetime, timedelta
from typing import Any
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session

from app.core import security
from app.core.config import settings
from app.db.session import get_db
from app.models.user import User
from app.models.customer import Customer
from app.models.account import PasswordResetToken
from app.schemas.user import Token, User as UserSchema
from app.schemas.account import CustomerRegister, PasswordResetRequest, PasswordResetConfirm
from app.routers.deps import get_current_user

router = APIRouter(prefix="/auth", tags=["auth"])

@router.post("/login", response_model=Token)
def login(
    db: Session = Depends(get_db),
    form_data: OAuth2PasswordRequestForm = Depends()
) -> Any:
    """
    OAuth2 compatible token login, retrieve a JWT access token.
    """
    user = db.query(User).filter(User.email == form_data.username).first()
    if not user or not security.verify_password(form_data.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email ou mot de passe incorrect.",
        )
    elif not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Compte désactivé. Veuillez contacter le support.",
        )
    
    # Check if customer profile is blocked
    customer = db.query(Customer).filter(Customer.user_id == user.id).first()
    if not customer:
        customer = db.query(Customer).filter(Customer.email == user.email).first()
        if customer and not customer.user_id:
            customer.user_id = user.id
            db.commit()

    if customer and customer.is_blocked:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=f"Votre compte client a été suspendu. Motif: {customer.block_reason or 'Non spécifié'}",
        )

    # Update last login time
    user.last_login = datetime.now()
    db.commit()

    try:
        from app.services.audit import log_action
        log_action(db, user=user, action="LOGIN", target_type="USER", target_id=user.id, details=f"Connexion réussie de {user.email}")
    except Exception:
        pass

    access_token_expires = timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    return {
        "access_token": security.create_access_token(
            user.id, expires_delta=access_token_expires, role=user.role
        ),
        "token_type": "bearer",
        "role": user.role,
        "full_name": user.full_name
    }

@router.post("/register")
def register_customer(
    customer_in: CustomerRegister,
    db: Session = Depends(get_db)
) -> Any:
    """
    Register a new customer account.
    """
    existing_user = db.query(User).filter(User.email == customer_in.email).first()
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Un compte avec cette adresse email existe déjà."
        )

    # Create User
    hashed_pwd = security.get_password_hash(customer_in.password)
    new_user = User(
        email=customer_in.email,
        hashed_password=hashed_pwd,
        full_name=customer_in.full_name,
        role="customer",
        is_active=True,
        last_login=datetime.now()
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    # Create linked Customer profile if not exists
    customer = db.query(Customer).filter(Customer.email == customer_in.email).first()
    if customer:
        customer.user_id = new_user.id
        customer.full_name = customer_in.full_name
        customer.phone = customer_in.phone or customer.phone
        customer.address = customer_in.address or customer.address
        customer.city = customer_in.city or customer.city
    else:
        customer = Customer(
            user_id=new_user.id,
            full_name=customer_in.full_name,
            email=customer_in.email,
            phone=customer_in.phone,
            address=customer_in.address,
            city=customer_in.city or "Conakry"
        )
        db.add(customer)
    
    db.commit()

    access_token_expires = timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    return {
        "access_token": security.create_access_token(
            new_user.id, expires_delta=access_token_expires, role=new_user.role
        ),
        "token_type": "bearer",
        "role": new_user.role,
        "full_name": new_user.full_name,
        "message": "Inscription réussie !"
    }

@router.post("/forgot-password")
def forgot_password(
    data: PasswordResetRequest,
    db: Session = Depends(get_db)
) -> Any:
    user = db.query(User).filter(User.email == data.email).first()
    if not user:
        # Return success even if email not found to avoid user enumeration
        return {"message": "Si l'adresse email existe, un code de réinitialisation vous a été généré."}

    token_str = secrets.token_urlsafe(32)
    expires = datetime.now() + timedelta(hours=2)

    reset_entry = PasswordResetToken(
        email=data.email,
        token=token_str,
        expires_at=expires,
        used=False
    )
    db.add(reset_entry)
    db.commit()

    return {
        "message": "Un lien / jeton de réinitialisation a été généré avec succès.",
        "reset_token": token_str # Convenient for demo/testing without email server
    }

@router.post("/reset-password")
def reset_password(
    data: PasswordResetConfirm,
    db: Session = Depends(get_db)
) -> Any:
    reset_entry = db.query(PasswordResetToken).filter(
        PasswordResetToken.token == data.token,
        PasswordResetToken.used == False
    ).first()

    if not reset_entry or reset_entry.expires_at < datetime.now():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Le jeton de réinitialisation est invalide ou expiré."
        )

    user = db.query(User).filter(User.email == reset_entry.email).first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Utilisateur non trouvé."
        )

    user.hashed_password = security.get_password_hash(data.new_password)
    reset_entry.used = True
    db.commit()

    return {"message": "Mot de passe réinitialisé avec succès. Vous pouvez maintenant vous connecter."}

@router.get("/me")
def read_user_me(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
) -> Any:
    """
    Get current logged-in user details with customer profile info if available.
    """
    customer = db.query(Customer).filter(Customer.user_id == current_user.id).first()
    if not customer:
        customer = db.query(Customer).filter(Customer.email == current_user.email).first()

    return {
        "id": current_user.id,
        "email": current_user.email,
        "full_name": current_user.full_name,
        "role": current_user.role,
        "is_active": current_user.is_active,
        "customer": {
            "id": customer.id if customer else None,
            "phone": customer.phone if customer else None,
            "address": customer.address if customer else None,
            "city": customer.city if customer else None,
            "avatar_url": customer.avatar_url if customer else None,
        } if customer else None
    }
