from typing import Any, List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import func
from app.db.session import get_db
from app.models.customer import Customer
from app.models.order import Order
from app.schemas.customer import CustomerBlockUpdate, CustomerOut
from app.routers.deps import active_gestionnaire
from app.services.audit import log_action

router = APIRouter(prefix="/customers", tags=["customers"])

@router.get("/", response_model=List[CustomerOut])
def list_customers(
    db: Session = Depends(get_db),
    current_user: Any = Depends(active_gestionnaire)
) -> Any:
    """
    List all customers with calculated purchase statistics.
    """
    customers = db.query(Customer).order_by(Customer.created_at.desc()).all()
    result = []

    for c in customers:
        orders_count = db.query(func.count(Order.id)).filter(Order.customer_id == c.id).scalar() or 0
        total_spent = db.query(func.sum(Order.total_amount)).filter(Order.customer_id == c.id, Order.payment_status == "paye").scalar() or 0.0

        c_dict = {
            "id": c.id,
            "full_name": c.full_name,
            "email": c.email,
            "phone": c.phone,
            "address": c.address,
            "city": c.city,
            "is_blocked": c.is_blocked,
            "block_reason": c.block_reason,
            "created_at": c.created_at,
            "updated_at": c.updated_at,
            "orders_count": orders_count,
            "total_spent": total_spent
        }
        result.append(c_dict)

    return result

@router.put("/{customer_id}/block", response_model=CustomerOut)
def toggle_block_customer(
    customer_id: int,
    block_in: CustomerBlockUpdate,
    db: Session = Depends(get_db),
    current_user: Any = Depends(active_gestionnaire)
) -> Any:
    customer = db.query(Customer).filter(Customer.id == customer_id).first()
    if not customer:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Client non trouvé.")
    
    customer.is_blocked = block_in.is_blocked
    customer.block_reason = block_in.block_reason if block_in.is_blocked else None
    db.commit()
    db.refresh(customer)

    action_name = "BLOCK" if block_in.is_blocked else "UNBLOCK"
    log_action(
        db,
        user=current_user,
        action=action_name,
        target_type="CUSTOMER",
        target_id=customer.id,
        details=f"{'Blocage' if block_in.is_blocked else 'Déblocage'} du client {customer.email}. Motif: {block_in.block_reason}"
    )

    orders_count = db.query(func.count(Order.id)).filter(Order.customer_id == customer.id).scalar() or 0
    total_spent = db.query(func.sum(Order.total_amount)).filter(Order.customer_id == customer.id, Order.payment_status == "paye").scalar() or 0.0

    return {
        "id": customer.id,
        "full_name": customer.full_name,
        "email": customer.email,
        "phone": customer.phone,
        "address": customer.address,
        "city": customer.city,
        "is_blocked": customer.is_blocked,
        "block_reason": customer.block_reason,
        "created_at": customer.created_at,
        "updated_at": customer.updated_at,
        "orders_count": orders_count,
        "total_spent": total_spent
    }
