import secrets
from datetime import datetime, timedelta
from typing import Any
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.core import security
from app.core.config import settings
from app.core.rate_limit import login_limit, register_limit, password_reset_limit
from app.db.session import get_db
from app.models.user import User
from app.models.account import PasswordResetToken
from app.schemas.user import Token
from app.schemas.account import (
    CustomerRegister, PasswordResetRequest, PasswordResetConfirm, EmailVerifyConfirm,
)
from app.routers.deps import get_current_user, find_customer_for_user
from app.services.email import send_email, esc
from app.services.audit import log_action

router = APIRouter(prefix="/auth", tags=["auth"])

GENERIC_RESET_MESSAGE = (
    "Si un compte existe avec cette adresse, un e-mail contenant un lien de "
    "réinitialisation vient d'être envoyé."
)


def _issue_token(user: User) -> dict:
    return {
        "access_token": security.create_access_token(
            user.id,
            expires_delta=timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES),
            role=user.role,
        ),
        "token_type": "bearer",
        "role": user.role,
        "full_name": user.full_name,
    }


def send_verification_email(user: User) -> None:
    token = security.create_email_verification_token(user.email)
    link = f"{settings.FRONTEND_URL}/compte/verifier-email?token={token}"
    html = f"""
    <h2>Bonjour {esc(user.full_name)},</h2>
    <p>Merci pour votre inscription sur <strong>AOD Mobile Connect &amp; Tech</strong>.</p>
    <p>Confirmez votre adresse e-mail en cliquant sur le lien ci-dessous
    (valable {settings.EMAIL_VERIFY_EXPIRE_HOURS} heures) :</p>
    <p><a href="{esc(link)}">Confirmer mon adresse e-mail</a></p>
    <p>Si vous n'êtes pas à l'origine de cette inscription, ignorez cet e-mail.</p>
    """
    send_email(user.email, "Confirmez votre adresse e-mail - AOD", html)


@router.post("/login", response_model=Token, dependencies=[Depends(login_limit)])
def login(
    db: Session = Depends(get_db),
    form_data: OAuth2PasswordRequestForm = Depends()
) -> Any:
    """OAuth2 compatible token login, retrieve a JWT access token."""
    email = form_data.username.strip().lower()
    user = db.query(User).filter(func.lower(User.email) == email).first()
    if not user or not security.verify_password(form_data.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email ou mot de passe incorrect.",
        )
    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Compte désactivé. Veuillez contacter le support.",
        )

    customer = find_customer_for_user(db, user)
    if customer and customer.is_blocked:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=f"Votre compte client a été suspendu. Motif: {customer.block_reason or 'Non spécifié'}",
        )

    user.last_login = datetime.now()
    db.commit()

    log_action(db, user=user, action="LOGIN", target_type="USER", target_id=user.id,
               details=f"Connexion réussie de {user.email}")

    return _issue_token(user)


@router.post("/register", dependencies=[Depends(register_limit)])
def register_customer(
    customer_in: CustomerRegister,
    db: Session = Depends(get_db)
) -> Any:
    """Register a new customer account (e-mail must then be confirmed)."""
    email = customer_in.email.lower()
    if db.query(User).filter(func.lower(User.email) == email).first():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Un compte avec cette adresse email existe déjà."
        )

    new_user = User(
        email=email,
        hashed_password=security.get_password_hash(customer_in.password),
        full_name=customer_in.full_name,
        role="customer",
        is_active=True,
        email_verified=False,
        last_login=datetime.now()
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    # Le profil client n'est créé que s'il n'existe pas déjà un profil invité avec
    # cet e-mail. Dans ce cas, il sera rattaché après confirmation de l'adresse.
    from app.models.customer import Customer
    if not db.query(Customer).filter(Customer.email == email).first():
        db.add(Customer(
            user_id=new_user.id,
            full_name=customer_in.full_name,
            email=email,
            phone=customer_in.phone,
            address=customer_in.address,
            city=customer_in.city or "Conakry"
        ))
        db.commit()

    send_verification_email(new_user)

    return {
        **_issue_token(new_user),
        "message": "Inscription réussie ! Un e-mail de confirmation vous a été envoyé.",
    }


@router.post("/verify-email")
def verify_email(data: EmailVerifyConfirm, db: Session = Depends(get_db)) -> Any:
    email = security.decode_email_verification_token(data.token)
    if not email:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Lien de confirmation invalide ou expiré."
        )
    email = email.lower()
    user = db.query(User).filter(func.lower(User.email) == email).first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Lien de confirmation invalide ou expiré."
        )
    if not user.email_verified:
        user.email_verified = True
        db.commit()
        db.refresh(user)
        # Rattache maintenant l'éventuel profil client invité
        find_customer_for_user(db, user)
    return {"message": "Adresse e-mail confirmée avec succès."}


@router.post("/resend-verification", dependencies=[Depends(password_reset_limit)])
def resend_verification(current_user: User = Depends(get_current_user)) -> Any:
    if current_user.email_verified:
        return {"message": "Votre adresse e-mail est déjà confirmée."}
    send_verification_email(current_user)
    return {"message": "Un nouvel e-mail de confirmation vient d'être envoyé."}


@router.post("/forgot-password", dependencies=[Depends(password_reset_limit)])
def forgot_password(
    data: PasswordResetRequest,
    db: Session = Depends(get_db)
) -> Any:
    email = data.email.lower()
    user = db.query(User).filter(func.lower(User.email) == email).first()
    # Même réponse que le compte existe ou non (pas d'énumération des comptes)
    if not user or not user.is_active:
        return {"message": GENERIC_RESET_MESSAGE}

    # Invalide les demandes précédentes
    db.query(PasswordResetToken).filter(
        PasswordResetToken.email == email, PasswordResetToken.used == False  # noqa: E712
    ).update({"used": True})

    raw_token = secrets.token_urlsafe(32)
    db.add(PasswordResetToken(
        email=email,
        token=security.hash_token(raw_token),  # seule l'empreinte est stockée
        expires_at=datetime.now() + timedelta(hours=settings.PASSWORD_RESET_EXPIRE_HOURS),
        used=False
    ))
    db.commit()

    link = f"{settings.FRONTEND_URL}/compte/reinitialiser-mot-de-passe?token={raw_token}"
    html = f"""
    <h2>Bonjour {esc(user.full_name)},</h2>
    <p>Vous avez demandé la réinitialisation de votre mot de passe
    <strong>AOD Mobile Connect &amp; Tech</strong>.</p>
    <p><a href="{esc(link)}">Choisir un nouveau mot de passe</a>
    (lien valable {settings.PASSWORD_RESET_EXPIRE_HOURS} heures, utilisable une seule fois).</p>
    <p>Si vous n'êtes pas à l'origine de cette demande, ignorez simplement cet e-mail :
    votre mot de passe actuel reste inchangé.</p>
    """
    send_email(email, "Réinitialisation de votre mot de passe - AOD", html)

    return {"message": GENERIC_RESET_MESSAGE}


@router.post("/reset-password", dependencies=[Depends(password_reset_limit)])
def reset_password(
    data: PasswordResetConfirm,
    db: Session = Depends(get_db)
) -> Any:
    reset_entry = db.query(PasswordResetToken).filter(
        PasswordResetToken.token == security.hash_token(data.token),
        PasswordResetToken.used == False  # noqa: E712
    ).first()

    if not reset_entry or reset_entry.expires_at < datetime.now():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Le jeton de réinitialisation est invalide ou expiré."
        )

    user = db.query(User).filter(func.lower(User.email) == reset_entry.email.lower()).first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Le jeton de réinitialisation est invalide ou expiré."
        )

    user.hashed_password = security.get_password_hash(data.new_password)
    # Recevoir le lien prouve la possession de l'adresse e-mail
    user.email_verified = True
    db.query(PasswordResetToken).filter(PasswordResetToken.email == reset_entry.email).update({"used": True})
    db.commit()

    log_action(db, user=user, action="UPDATE", target_type="USER", target_id=user.id,
               details="Réinitialisation du mot de passe")

    return {"message": "Mot de passe réinitialisé avec succès. Vous pouvez maintenant vous connecter."}


@router.get("/me")
def read_user_me(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
) -> Any:
    """Current logged-in user with customer profile info if available."""
    customer = find_customer_for_user(db, current_user)

    return {
        "id": current_user.id,
        "email": current_user.email,
        "full_name": current_user.full_name,
        "role": current_user.role,
        "is_active": current_user.is_active,
        "email_verified": current_user.email_verified,
        "customer": {
            "id": customer.id,
            "phone": customer.phone,
            "address": customer.address,
            "city": customer.city,
            "avatar_url": customer.avatar_url,
        } if customer else None
    }
