from typing import Any, Dict
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func

from app.db.session import get_db
from app.models.product import Product
from app.models.service import Service
from app.models.lead import QuoteRequest, ContactMessage, NewsletterSubscriber
from app.routers.deps import active_editor

router = APIRouter(prefix="/stats", tags=["stats"])

@router.get("/", response_model=Dict[str, Any])
def read_dashboard_stats(
    db: Session = Depends(get_db),
    current_user: Any = Depends(active_editor)
) -> Any:
    """
    Retrieve aggregated dashboard stats (admin/editor).
    """
    total_products = db.query(func.count(Product.id)).scalar() or 0
    total_services = db.query(func.count(Service.id)).scalar() or 0
    total_subscribers = db.query(func.count(NewsletterSubscriber.id)).filter(NewsletterSubscriber.is_active == True).scalar() or 0
    
    # Quote Requests breakdown
    total_quotes = db.query(func.count(QuoteRequest.id)).scalar() or 0
    new_quotes = db.query(func.count(QuoteRequest.id)).filter(QuoteRequest.status == "nouveau").scalar() or 0
    pending_quotes = db.query(func.count(QuoteRequest.id)).filter(QuoteRequest.status == "en_cours").scalar() or 0
    
    # Contact Messages breakdown
    total_contacts = db.query(func.count(ContactMessage.id)).scalar() or 0
    unread_contacts = db.query(func.count(ContactMessage.id)).filter(ContactMessage.is_read == False).scalar() or 0

    # Get 5 recent quote requests
    recent_quotes = db.query(QuoteRequest).order_by(QuoteRequest.created_at.desc()).limit(5).all()
    recent_quotes_list = []
    for q in recent_quotes:
        recent_quotes_list.append({
            "id": q.id,
            "full_name": q.full_name,
            "phone": q.phone,
            "email": q.email,
            "status": q.status,
            "created_at": q.created_at.isoformat(),
            "product_name": q.product.name if q.product else None,
            "service_name": q.service.name if q.service else None
        })

    return {
        "products": {
            "total": total_products
        },
        "services": {
            "total": total_services
        },
        "subscribers": {
            "total": total_subscribers
        },
        "quotes": {
            "total": total_quotes,
            "new": new_quotes,
            "pending": pending_quotes
        },
        "contacts": {
            "total": total_contacts,
            "unread": unread_contacts
        },
        "recent_quotes": recent_quotes_list
    }
