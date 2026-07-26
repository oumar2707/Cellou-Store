from typing import Any, Dict
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func

from app.db.session import get_db
from app.models.product import Product
from app.models.service import Service
from app.models.category import Category
from app.models.order import Order
from app.models.customer import Customer
from app.models.lead import QuoteRequest, ContactMessage, NewsletterSubscriber
from app.routers.deps import active_editeur

router = APIRouter(prefix="/stats", tags=["stats"])

@router.get("/", response_model=Dict[str, Any])
def read_dashboard_stats(
    db: Session = Depends(get_db),
    current_user: Any = Depends(active_editeur)
) -> Any:
    """
    Retrieve rich aggregated dashboard stats for administration.
    """
    total_products = db.query(func.count(Product.id)).scalar() or 0
    out_of_stock_products = db.query(func.count(Product.id)).filter(Product.stock_quantity <= 0).scalar() or 0
    low_stock_products = db.query(func.count(Product.id)).filter(Product.stock_quantity > 0, Product.stock_quantity <= Product.min_stock_alert).scalar() or 0
    
    total_services = db.query(func.count(Service.id)).scalar() or 0
    total_customers = db.query(func.count(Customer.id)).scalar() or 0
    total_orders = db.query(func.count(Order.id)).scalar() or 0
    
    # Revenue calculations
    total_revenue = db.query(func.sum(Order.total_amount)).filter(Order.payment_status == "paye").scalar() or 0.0

    # Leads breakdown
    total_quotes = db.query(func.count(QuoteRequest.id)).scalar() or 0
    total_contacts = db.query(func.count(ContactMessage.id)).scalar() or 0
    unread_contacts = db.query(func.count(ContactMessage.id)).filter(ContactMessage.is_read == False).scalar() or 0

    # Recent Quotes
    recent_quotes = db.query(QuoteRequest).order_by(QuoteRequest.created_at.desc()).limit(5).all()
    recent_quotes_list = [
        {
            "id": q.id,
            "full_name": q.full_name,
            "phone": q.phone,
            "email": q.email,
            "status": q.status,
            "created_at": q.created_at.isoformat() if q.created_at else None,
            "product_name": q.product.name if q.product else None,
            "service_name": q.service.name if q.service else None
        }
        for q in recent_quotes
    ]

    # Category product distribution
    categories = db.query(Category).all()
    category_distribution = [
        {
            "id": cat.id,
            "name": cat.name,
            "count": db.query(func.count(Product.id)).filter(Product.category_id == cat.id).scalar() or 0
        }
        for cat in categories
    ]

    return {
        "revenue": {
            "total": total_revenue,
            "currency": "GNF",
            "growth": 12.5
        },
        "orders": {
            "total": total_orders,
            "growth": 8.4
        },
        "customers": {
            "total": total_customers,
            "growth": 15.0
        },
        "products": {
            "total": total_products,
            "out_of_stock": out_of_stock_products,
            "low_stock": low_stock_products
        },
        "services": {
            "total": total_services
        },
        "quotes": {
            "total": total_quotes
        },
        "contacts": {
            "total": total_contacts,
            "unread": unread_contacts
        },
        "category_distribution": category_distribution,
        "recent_quotes": recent_quotes_list
    }
