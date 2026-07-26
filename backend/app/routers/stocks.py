from typing import Any, List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.models.stock import StockMovement
from app.models.product import Product
from app.schemas.stock import StockAdjustmentCreate, StockMovementOut
from app.routers.deps import active_gestionnaire
from app.services.audit import log_action

router = APIRouter(prefix="/stocks", tags=["stocks"])

@router.get("/movements", response_model=List[StockMovementOut])
def list_stock_movements(
    db: Session = Depends(get_db),
    current_user: Any = Depends(active_gestionnaire)
) -> Any:
    """
    List all stock movement history records.
    """
    movements = db.query(StockMovement).order_by(StockMovement.created_at.desc()).all()
    result = []
    for m in movements:
        result.append({
            "id": m.id,
            "product_id": m.product_id,
            "product_name": m.product.name if m.product else "Produit inconnu",
            "variant_id": m.variant_id,
            "change_type": m.change_type,
            "quantity": m.quantity,
            "reason": m.reason,
            "user_name": m.user.full_name if m.user else "Système",
            "created_at": m.created_at
        })
    return result

@router.get("/alerts")
def get_stock_alerts(
    db: Session = Depends(get_db),
    current_user: Any = Depends(active_gestionnaire)
) -> Any:
    """
    Get products with stock <= min_stock_alert.
    """
    alert_products = db.query(Product).filter(Product.stock_quantity <= Product.min_stock_alert).all()
    return [
        {
            "id": p.id,
            "name": p.name,
            "sku": p.sku,
            "stock_quantity": p.stock_quantity,
            "min_stock_alert": p.min_stock_alert,
            "is_out_of_stock": p.stock_quantity <= 0
        }
        for p in alert_products
    ]

@router.post("/adjust", response_model=StockMovementOut)
def adjust_stock(
    adj_in: StockAdjustmentCreate,
    db: Session = Depends(get_db),
    current_user: Any = Depends(active_gestionnaire)
) -> Any:
    product = db.query(Product).filter(Product.id == adj_in.product_id).first()
    if not product:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Produit non trouvé.")

    # Calculate new stock
    if adj_in.change_type == "entry":
        product.stock_quantity += abs(adj_in.quantity)
    elif adj_in.change_type == "exit":
        product.stock_quantity = max(0, product.stock_quantity - abs(adj_in.quantity))
    elif adj_in.change_type == "adjustment":
        product.stock_quantity = max(0, adj_in.quantity)

    db.commit()
    db.refresh(product)

    movement = StockMovement(
        product_id=product.id,
        variant_id=adj_in.variant_id,
        change_type=adj_in.change_type,
        quantity=adj_in.quantity,
        reason=adj_in.reason,
        user_id=current_user.id
    )
    db.add(movement)
    db.commit()
    db.refresh(movement)

    log_action(
        db,
        user=current_user,
        action="UPDATE",
        target_type="STOCK",
        target_id=product.id,
        details=f"Mouvement stock '{adj_in.change_type}' ({adj_in.quantity}) sur '{product.name}'. Nouveau stock: {product.stock_quantity}"
    )

    return {
        "id": movement.id,
        "product_id": product.id,
        "product_name": product.name,
        "variant_id": movement.variant_id,
        "change_type": movement.change_type,
        "quantity": movement.quantity,
        "reason": movement.reason,
        "user_name": current_user.full_name,
        "created_at": movement.created_at
    }
