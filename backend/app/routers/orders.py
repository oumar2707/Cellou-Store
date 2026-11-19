import secrets
from typing import Any, List, Optional
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session

from app.core.rate_limit import order_limit
from app.db.session import get_db
from app.models.order import Order, OrderItem
from app.models.customer import Customer
from app.models.product import Product, ProductVariant
from app.models.stock import StockMovement
from app.models.user import User
from app.schemas.order import OrderCreate, OrderStatusUpdate, OrderOut
from app.routers.deps import active_gestionnaire, get_optional_user, get_current_customer
from app.services.audit import log_action
from app.services.pricing import find_valid_coupon, compute_discount

router = APIRouter(prefix="/orders", tags=["orders"])


def generate_order_number(db: Session) -> str:
    for _ in range(10):
        number = f"AOD-{secrets.token_hex(4).upper()}"
        if not db.query(Order.id).filter(Order.order_number == number).first():
            return number
    raise HTTPException(status_code=500, detail="Impossible de générer un numéro de commande.")


def _resolve_customer(db: Session, order_in: OrderCreate, user: Optional[User]) -> Customer:
    # Client connecté : la commande est toujours rattachée à SON profil
    if user is not None:
        return get_current_customer(db=db, current_user=user)

    # Commande invité
    if not order_in.customer_email or not order_in.customer_name or not order_in.customer_phone:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Nom, e-mail et téléphone sont obligatoires pour commander sans compte."
        )
    email = order_in.customer_email.lower()
    customer = db.query(Customer).filter(Customer.email == email).first()
    if customer:
        if customer.user_id is not None:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Un compte client existe déjà avec cet e-mail. Veuillez vous connecter pour commander."
            )
        if customer.is_blocked:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Ce compte client a été suspendu. Contactez le support."
            )
        return customer

    customer = Customer(
        full_name=order_in.customer_name,
        email=email,
        phone=order_in.customer_phone,
        address=order_in.shipping_address,
    )
    db.add(customer)
    db.flush()
    return customer


def _move_stock(db: Session, product: Product, quantity: int, change_type: str, reason: str,
                user_id: Optional[int] = None) -> None:
    if change_type == "exit":
        product.stock_quantity = (product.stock_quantity or 0) - quantity
    else:
        product.stock_quantity = (product.stock_quantity or 0) + quantity
    db.add(StockMovement(
        product_id=product.id,
        change_type=change_type,
        quantity=quantity,
        reason=reason,
        user_id=user_id,
    ))


@router.get("/", response_model=List[OrderOut])
def list_orders(
    db: Session = Depends(get_db),
    current_user: Any = Depends(active_gestionnaire),
    status_filter: Optional[str] = Query(None)
) -> Any:
    """List all customer orders."""
    query = db.query(Order)
    if status_filter:
        query = query.filter(Order.status == status_filter)
    return query.order_by(Order.created_at.desc()).all()


@router.post("/", response_model=OrderOut, status_code=status.HTTP_201_CREATED,
             dependencies=[Depends(order_limit)])
def create_order(
    order_in: OrderCreate,
    db: Session = Depends(get_db),
    current_user: Optional[User] = Depends(get_optional_user),
) -> Any:
    """
    Crée une commande. Les prix, la remise et le total sont recalculés à partir de
    la base : les montants envoyés par le navigateur ne sont jamais utilisés.
    """
    customer = _resolve_customer(db, order_in, current_user)

    # Regroupe les lignes identiques (même produit + même variante)
    wanted: dict[tuple, int] = {}
    for it in order_in.items:
        key = (it.product_id, it.variant_id)
        wanted[key] = wanted.get(key, 0) + it.quantity

    # Verrouille les produits concernés pour éviter la survente en cas de commandes simultanées
    product_ids = sorted({pid for pid, _ in wanted})
    products = {
        p.id: p for p in db.query(Product).filter(Product.id.in_(product_ids)).with_for_update().all()
    }

    lines = []
    qty_per_product: dict[int, int] = {}
    for (pid, vid), qty in wanted.items():
        product = products.get(pid)
        if not product or not product.is_active:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST,
                                detail=f"Le produit #{pid} n'est plus disponible.")
        variant = None
        if vid is not None:
            variant = db.query(ProductVariant).filter(
                ProductVariant.id == vid, ProductVariant.product_id == pid
            ).first()
            if not variant:
                raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST,
                                    detail=f"Variante invalide pour « {product.name} ».")
        modifier = float(variant.price_modifier or 0) if variant else 0.0
        unit_price = float(product.price) + modifier
        name = product.name + (f" ({variant.attribute_name} : {variant.value})" if variant else "")
        lines.append((product, variant, name, unit_price, qty))
        qty_per_product[pid] = qty_per_product.get(pid, 0) + qty

    for pid, qty in qty_per_product.items():
        product = products[pid]
        if (product.stock_quantity or 0) < qty:
            available = max(product.stock_quantity or 0, 0)
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Stock insuffisant pour « {product.name} » ({available} disponible(s))."
            )

    subtotal = float(sum(unit_price * qty for _, _, _, unit_price, qty in lines))

    coupon = None
    if order_in.coupon_code:
        coupon = find_valid_coupon(db, order_in.coupon_code, subtotal, lock=True)
    discount = compute_discount(coupon, subtotal)

    order = Order(
        order_number=generate_order_number(db),
        customer_id=customer.id,
        total_amount=subtotal - discount,
        discount_amount=discount,
        status="en_attente",
        shipping_address=order_in.shipping_address,
        payment_method=order_in.payment_method,
        payment_status="non_paye",
    )
    db.add(order)
    db.flush()

    for product, variant, name, unit_price, qty in lines:
        db.add(OrderItem(
            order_id=order.id,
            product_id=product.id,
            variant_id=variant.id if variant else None,
            product_name=name,
            unit_price=unit_price,
            quantity=qty,
            subtotal=unit_price * qty,
        ))
        _move_stock(db, product, qty, "exit", f"Commande {order.order_number}")

    if coupon:
        coupon.current_uses = (coupon.current_uses or 0) + 1

    db.commit()
    db.refresh(order)

    log_action(db, user=None, action="CREATE", target_type="ORDER", target_id=order.id,
               details=f"Nouvelle commande Web #{order.order_number} de {customer.full_name}")
    return order


@router.put("/{order_id}/status", response_model=OrderOut)
def update_order_status(
    order_id: int,
    status_in: OrderStatusUpdate,
    db: Session = Depends(get_db),
    current_user: Any = Depends(active_gestionnaire)
) -> Any:
    order = db.query(Order).filter(Order.id == order_id).with_for_update().first()
    if not order:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Commande non trouvée.")

    old_status = order.status
    new_status = status_in.status

    # Annulation : on remet les articles en stock. Ré-ouverture : on les retire à nouveau.
    if old_status != "annulee" and new_status == "annulee":
        for item in order.items:
            if item.product:
                _move_stock(db, item.product, item.quantity, "entry",
                            f"Annulation commande {order.order_number}", current_user.id)
    elif old_status == "annulee" and new_status != "annulee":
        for item in order.items:
            if item.product:
                if (item.product.stock_quantity or 0) < item.quantity:
                    raise HTTPException(
                        status_code=status.HTTP_400_BAD_REQUEST,
                        detail=f"Stock insuffisant pour réactiver la commande (« {item.product.name} »)."
                    )
                _move_stock(db, item.product, item.quantity, "exit",
                            f"Réactivation commande {order.order_number}", current_user.id)

    order.status = new_status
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
