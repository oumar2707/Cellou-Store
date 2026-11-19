from typing import Any, List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.core.config import settings
from app.models.lead import QuoteRequest, ContactMessage, NewsletterSubscriber
from app.models.product import Product
from app.models.service import Service
from app.schemas.lead import (
    QuoteRequest as QuoteRequestSchema, QuoteRequestCreate, QuoteRequestUpdate,
    ContactMessage as ContactMessageSchema, ContactMessageCreate, ContactMessageUpdate,
    NewsletterSubscriber as NewsletterSubscriberSchema, NewsletterSubscriberCreate
)
from app.routers.deps import active_editor
from app.services.recaptcha import verify_recaptcha
from app.services.email import send_email, esc
from app.core.rate_limit import public_form_limit

router = APIRouter(prefix="/leads", tags=["leads"])

QUOTE_STATUSES = {"nouveau", "pending", "en_cours", "traité", "traite", "completed", "annulé", "annule"}

# --- QUOTE REQUESTS ---

@router.post("/quotes", response_model=QuoteRequestSchema, status_code=status.HTTP_201_CREATED,
             dependencies=[Depends(public_form_limit)])
def create_quote_request(
    *,
    db: Session = Depends(get_db),
    quote_in: QuoteRequestCreate
) -> Any:
    """
    Submit a new quote request (public).
    """
    # 1. Verify reCAPTCHA
    if not verify_recaptcha(quote_in.recaptcha_token):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Anti-spam verification failed."
        )

    # 2. Verify Product or Service existence if referenced
    product_name = None
    service_name = None
    
    if quote_in.product_id:
        prod = db.query(Product).filter(Product.id == quote_in.product_id).first()
        if not prod:
            raise HTTPException(status_code=404, detail="Product not found")
        product_name = prod.name
        
    if quote_in.service_id:
        srv = db.query(Service).filter(Service.id == quote_in.service_id).first()
        if not srv:
            raise HTTPException(status_code=404, detail="Service not found")
        service_name = srv.name

    # 3. Save to database
    quote_data = quote_in.model_dump(exclude={"recaptcha_token"})
    quote = QuoteRequest(**quote_data)
    db.add(quote)
    db.commit()
    db.refresh(quote)

    # 4. Send Transactional Emails
    client_html = f"""
    <h2>Bonjour {esc(quote.full_name)},</h2>
    <p>Nous avons bien reçu votre demande de devis pour <strong>AOD Mobile Connect & Tech</strong>.</p>
    <p><strong>Détails du devis :</strong></p>
    <ul>
        <li>{f"Produit : {esc(product_name)}" if product_name else ""}</li>
        <li>{f"Service : {esc(service_name)}" if service_name else ""}</li>
        <li>Message : {esc(quote.message) or 'Aucun message particulier'}</li>
    </ul>
    <p>Un technicien va étudier votre demande et vous répondra dans les plus brefs délais (généralement sous 24h).</p>
    <br/>
    <p>Cordialement,</p>
    <p>L'équipe AOD Mobile Connect & Tech</p>
    """
    send_email(quote.email, "Confirmation de votre demande de devis - AOD", client_html)

    # Admin notification
    admin_html = f"""
    <h2>Nouvelle demande de devis reçue !</h2>
    <ul>
        <li>Client : {esc(quote.full_name)}</li>
        <li>Téléphone : {esc(quote.phone)}</li>
        <li>Email : {esc(quote.email)}</li>
        <li>{f"Produit : {esc(product_name)}" if product_name else ""}</li>
        <li>{f"Service : {esc(service_name)}" if service_name else ""}</li>
        <li>Message : {esc(quote.message)}</li>
    </ul>
    <p><a href="{settings.FRONTEND_URL}/admin/leads">Accéder au tableau de bord Admin</a></p>
    """
    # Send copy to support/admin email
    send_email(settings.DEFAULT_EMAIL, "ALERTE: Nouveau Devis Reçu", admin_html)


    return quote

@router.get("/quotes", response_model=List[QuoteRequestSchema])
def read_quote_requests(
    db: Session = Depends(get_db),
    current_user: Any = Depends(active_editor)
) -> Any:
    """
    Retrieve all quote requests (admin/editor).
    """
    return db.query(QuoteRequest).order_by(QuoteRequest.created_at.desc()).all()

@router.put("/quotes/{quote_id}", response_model=QuoteRequestSchema)
def update_quote_request_status(
    *,
    db: Session = Depends(get_db),
    quote_id: int,
    status_in: QuoteRequestUpdate,
    current_user: Any = Depends(active_editor)
) -> Any:
    """
    Update quote request status (admin/editor).
    """
    quote = db.query(QuoteRequest).filter(QuoteRequest.id == quote_id).first()
    if not quote:
        raise HTTPException(status_code=404, detail="Quote request not found")
    if status_in.status not in QUOTE_STATUSES:
        raise HTTPException(status_code=400, detail="Statut de devis invalide.")
    quote.status = status_in.status
    db.commit()
    db.refresh(quote)
    return quote

from app.routers.deps import active_editor, get_current_user
from app.models.user import User

@router.get("/my-requests")
def get_my_requests(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
) -> Any:
    """
    Retrieve quote requests and contact messages for the currently logged-in customer.
    """
    # Les demandes sont associées par e-mail : on exige une adresse vérifiée,
    # sinon n'importe qui pourrait lire les demandes d'un autre en s'inscrivant
    # avec son e-mail.
    if not current_user.email_verified:
        return {"quotes": [], "contacts": [], "email_verified": False}

    user_quotes = db.query(QuoteRequest).filter(QuoteRequest.email == current_user.email).order_by(QuoteRequest.created_at.desc()).all()
    user_contacts = db.query(ContactMessage).filter(ContactMessage.email == current_user.email).order_by(ContactMessage.created_at.desc()).all()

    # Format quotes with product/service names
    formatted_quotes = []
    for q in user_quotes:
        formatted_quotes.append({
            "id": q.id,
            "full_name": q.full_name,
            "email": q.email,
            "phone": q.phone,
            "message": q.message,
            "status": q.status,
            "created_at": q.created_at,
            "product_name": q.product.name if q.product else (q.service.name if q.service else "Demande de devis")
        })

    formatted_contacts = []
    for c in user_contacts:
        formatted_contacts.append({
            "id": c.id,
            "full_name": c.full_name,
            "email": c.email,
            "phone": c.phone,
            "subject": c.subject,
            "message": c.message,
            "is_read": c.is_read,
            "created_at": c.created_at
        })

    return {
        "quotes": formatted_quotes,
        "contacts": formatted_contacts,
        "email_verified": True
    }

@router.patch("/quotes/{quote_id}/status", response_model=QuoteRequestSchema)
def patch_quote_request_status(
    *,
    db: Session = Depends(get_db),
    quote_id: int,
    status: str,
    current_user: Any = Depends(active_editor)
) -> Any:
    if status not in QUOTE_STATUSES:
        raise HTTPException(status_code=400, detail="Statut de devis invalide.")
    quote = db.query(QuoteRequest).filter(QuoteRequest.id == quote_id).first()
    if not quote:
        raise HTTPException(status_code=404, detail="Quote request not found")
    
    quote.status = status
    db.commit()
    db.refresh(quote)

    # Send automatic notification email if status is completed/traité
    if status in ["traité", "completed"]:
        prod_title = quote.product.name if quote.product else (quote.service.name if quote.service else "votre demande")
        html_msg = f"""
        <h2>Bonjour {esc(quote.full_name)},</h2>
        <p>Votre demande de devis concernant <strong>"{esc(prod_title)}"</strong> a été traitée par notre équipe AOD Mobile Connect & Tech.</p>
        <p>Notre équipe vous a adressé notre meilleure offre. Vous pouvez consulter vos messages sur votre <a href="{settings.FRONTEND_URL}/compte?tab=requests">Espace Client AOD MCT</a> ou répondre directement via WhatsApp au +224 629 19 52 03.</p>
        <br/>
        <p>Cordialement,<br/><strong>L'équipe AOD Mobile Connect & Tech</strong></p>
        """
        send_email(quote.email, f"Devis Traité - {prod_title}", html_msg)

    return quote



# --- CONTACT MESSAGES ---

@router.post("/contact", response_model=ContactMessageSchema, status_code=status.HTTP_201_CREATED,
             dependencies=[Depends(public_form_limit)])
def create_contact_message(
    *,
    db: Session = Depends(get_db),
    message_in: ContactMessageCreate
) -> Any:
    """
    Submit a contact message (public).
    """
    if not verify_recaptcha(message_in.recaptcha_token):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Anti-spam verification failed."
        )

    msg_data = message_in.model_dump(exclude={"recaptcha_token"})
    message = ContactMessage(**msg_data)
    db.add(message)
    db.commit()
    db.refresh(message)

    # Admin Alert Email
    admin_html = f"""
    <h2>Nouveau message de contact reçu !</h2>
    <ul>
        <li>Nom : {esc(message.full_name)}</li>
        <li>Email : {esc(message.email)}</li>
        <li>Téléphone : {esc(message.phone) or 'Non spécifié'}</li>
        <li>Sujet : {esc(message.subject)}</li>
    </ul>
    <p><strong>Message :</strong></p>
    <p style="white-space:pre-wrap">{esc(message.message)}</p>
    """
    send_email(settings.DEFAULT_EMAIL, f"Contact: {esc(message.subject)}", admin_html)


    return message

@router.get("/contact", response_model=List[ContactMessageSchema])
def read_contact_messages(
    db: Session = Depends(get_db),
    current_user: Any = Depends(active_editor)
) -> Any:
    """
    Retrieve all contact messages (admin/editor).
    """
    return db.query(ContactMessage).order_by(ContactMessage.created_at.desc()).all()

@router.put("/contact/{message_id}", response_model=ContactMessageSchema)
def mark_contact_message_read(
    *,
    db: Session = Depends(get_db),
    message_id: int,
    message_in: ContactMessageUpdate,
    current_user: Any = Depends(active_editor)
) -> Any:
    """
    Mark contact message as read (admin/editor).
    """
    message = db.query(ContactMessage).filter(ContactMessage.id == message_id).first()
    if not message:
        raise HTTPException(status_code=404, detail="Message not found")
    message.is_read = message_in.is_read
    db.commit()
    db.refresh(message)
    return message

@router.patch("/contact/{message_id}/status", response_model=ContactMessageSchema)
def patch_contact_message_status(
    *,
    db: Session = Depends(get_db),
    message_id: int,
    is_read: bool = True,
    current_user: Any = Depends(active_editor)
) -> Any:
    message = db.query(ContactMessage).filter(ContactMessage.id == message_id).first()
    if not message:
        raise HTTPException(status_code=404, detail="Message not found")
    message.is_read = is_read
    db.commit()
    db.refresh(message)

    if is_read:
        html_msg = f"""
        <h2>Bonjour {esc(message.full_name)},</h2>
        <p>Notre équipe AOD Mobile Connect & Tech a traité votre message concernant : <strong>"{esc(message.subject)}"</strong>.</p>
        <p>Vous pouvez consulter le suivi de vos messages dans votre <a href="{settings.FRONTEND_URL}/compte?tab=requests">Espace Client AOD MCT</a>.</p>
        <br/>
        <p>Cordialement,<br/><strong>L'équipe AOD Mobile Connect & Tech</strong></p>
        """
        send_email(message.email, f"Message Traité - {esc(message.subject)}", html_msg)

    return message



# --- NEWSLETTER ---

@router.post("/newsletter", response_model=NewsletterSubscriberSchema, status_code=status.HTTP_201_CREATED,
             dependencies=[Depends(public_form_limit)])
def subscribe_newsletter(
    *,
    db: Session = Depends(get_db),
    subscriber_in: NewsletterSubscriberCreate
) -> Any:
    """
    Subscribe to newsletter (public).
    """
    email = subscriber_in.email.lower()
    existing = db.query(NewsletterSubscriber).filter(NewsletterSubscriber.email == email).first()
    if existing:
        if not existing.is_active:
            existing.is_active = True
            db.commit()
            db.refresh(existing)
        return existing
        
    subscriber = NewsletterSubscriber(email=email)
    db.add(subscriber)
    db.commit()
    db.refresh(subscriber)
    return subscriber

@router.get("/newsletter", response_model=List[NewsletterSubscriberSchema])
def read_newsletter_subscribers(
    db: Session = Depends(get_db),
    current_user: Any = Depends(active_editor)
) -> Any:
    """
    Retrieve all newsletter subscribers (admin/editor).
    """
    return db.query(NewsletterSubscriber).all()
