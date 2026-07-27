import random
import string
from typing import Any, List, Optional
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.models.order import Order, OrderItem
from app.models.customer import Customer
from app.schemas.order import OrderCreate, OrderStatusUpdate, OrderOut
from app.routers.deps import active_gestionnaire
from app.services.audit import log_action

router = APIRouter(prefix="/orders", tags=["orders"])

def generate_order_number():
    rand_str = ''.join(random.choices(string.digits, k=6))
    return f"AOD-{rand_str}"

@router.get("/", response_model=List[OrderOut])
def list_orders(
    db: Session = Depends(get_db),
    current_user: Any = Depends(active_gestionnaire),
    status_filter: Optional[str] = Query(None)
) -> Any:
    """
    List all customer orders.
    """
    query = db.query(Order)
    if status_filter:
        query = query.filter(Order.status == status_filter)
    
    return query.order_by(Order.created_at.desc()).all()

@router.post("/", response_model=OrderOut)
def create_order(
    order_in: OrderCreate,
    db: Session = Depends(get_db)
) -> Any:
    # Check or create customer if needed
    customer_id = order_in.customer_id
    if not customer_id and order_in.customer_email:
        customer = db.query(Customer).filter(Customer.email == order_in.customer_email).first()
        if not customer:
            customer = Customer(
                full_name=order_in.customer_name or "Client AOD MCT",
                email=order_in.customer_email,
                phone=order_in.customer_phone,
                address=order_in.shipping_address
            )
            db.add(customer)
            db.commit()
            db.refresh(customer)
        else:
            # Update phone/address if missing
            if not customer.phone and order_in.customer_phone:
                customer.phone = order_in.customer_phone
            if not customer.address and order_in.shipping_address:
                customer.address = order_in.shipping_address
            db.commit()
        customer_id = customer.id

    order_num = generate_order_number()
    order = Order(
        order_number=order_num,
        customer_id=customer_id,
        total_amount=order_in.total_amount,
        discount_amount=order_in.discount_amount or 0.0,
        status=order_in.status or "en_attente",
        shipping_address=order_in.shipping_address,
        payment_method=order_in.payment_method or "especes",
        payment_status=order_in.payment_status or "non_paye"
    )
    db.add(order)
    db.commit()
    db.refresh(order)

    # Add items
    for item_data in order_in.items:
        item = OrderItem(
            order_id=order.id,
            product_id=item_data.product_id,
            variant_id=item_data.variant_id,
            product_name=item_data.product_name,
            unit_price=item_data.unit_price,
            quantity=item_data.quantity,
            subtotal=item_data.subtotal
        )
        db.add(item)
    
    db.commit()
    db.refresh(order)

    try:
        log_action(db, user=None, action="CREATE", target_type="ORDER", target_id=order.id, details=f"Nouvelle commande Web #{order.order_number} de {order_in.customer_name or 'Client'}")
    except Exception:
        pass

    return order


@router.put("/{order_id}/status", response_model=OrderOut)
def update_order_status(
    order_id: int,
    status_in: OrderStatusUpdate,
    db: Session = Depends(get_db),
    current_user: Any = Depends(active_gestionnaire)
) -> Any:
    order = db.query(Order).filter(Order.id == order_id).first()
    if not order:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Commande non trouvée.")
    
    old_status = order.status
    order.status = status_in.status
    if status_in.payment_status:
        order.payment_status = status_in.payment_status

    db.commit()
    db.refresh(order)

    log_action(
        db, 
        user=current_user, 
        action="UPDATE", 
        target_type="ORDER", 
        target_id=order.id, 
        details=f"Changement statut commande #{order.order_number}: {old_status} -> {order.status}"
    )
    return order
