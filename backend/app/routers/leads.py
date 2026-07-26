from typing import Any, List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.db.session import get_db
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
from app.services.email import send_email

router = APIRouter(prefix="/leads", tags=["leads"])

# --- QUOTE REQUESTS ---

@router.post("/quotes", response_model=QuoteRequestSchema, status_code=status.HTTP_201_CREATED)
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
    <h2>Bonjour {quote.full_name},</h2>
    <p>Nous avons bien reçu votre demande de devis pour <strong>AOD Mobile Connect & Tech</strong>.</p>
    <p><strong>Détails du devis :</strong></p>
    <ul>
        <li>{f"Produit : {product_name}" if product_name else ""}</li>
        <li>{f"Service : {service_name}" if service_name else ""}</li>
        <li>Message : {quote.message or 'Aucun message particulier'}</li>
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
        <li>Client : {quote.full_name}</li>
        <li>Téléphone : {quote.phone}</li>
        <li>Email : {quote.email}</li>
        <li>{f"Produit : {product_name}" if product_name else ""}</li>
        <li>{f"Service : {service_name}" if service_name else ""}</li>
        <li>Message : {quote.message}</li>
    </ul>
    <p><a href="http://localhost:3000/admin/leads">Accéder au tableau de bord Admin</a></p>
    """
    # Send copy to support/admin email
    send_email("contact@aodmobileconnect.com", "ALERTE: Nouveau Devis Reçu", admin_html)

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
    quote.status = status_in.status
    db.commit()
    db.refresh(quote)
    return quote

# --- CONTACT MESSAGES ---

@router.post("/contact", response_model=ContactMessageSchema, status_code=status.HTTP_201_CREATED)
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
        <li>Nom : {message.full_name}</li>
        <li>Email : {message.email}</li>
        <li>Téléphone : {message.phone or 'Non spécifié'}</li>
        <li>Sujet : {message.subject}</li>
    </ul>
    <p><strong>Message :</strong></p>
    <p>{message.message}</p>
    """
    send_email("contact@aodmobileconnect.com", f"Contact: {message.subject}", admin_html)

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

# --- NEWSLETTER ---

@router.post("/newsletter", response_model=NewsletterSubscriberSchema, status_code=status.HTTP_201_CREATED)
def subscribe_newsletter(
    *,
    db: Session = Depends(get_db),
    subscriber_in: NewsletterSubscriberCreate
) -> Any:
    """
    Subscribe to newsletter (public).
    """
    existing = db.query(NewsletterSubscriber).filter(NewsletterSubscriber.email == subscriber_in.email).first()
    if existing:
        if not existing.is_active:
            existing.is_active = True
            db.commit()
            db.refresh(existing)
        return existing
        
    subscriber = NewsletterSubscriber(email=subscriber_in.email)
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
