"""
Calculs de prix côté serveur.

Règle d'or : on ne fait JAMAIS confiance aux montants envoyés par le navigateur.
Prix, remises et totaux sont recalculés ici à partir de la base de données.
"""
from datetime import datetime
from typing import Optional

from fastapi import HTTPException, status
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.models.coupon import Coupon


def find_valid_coupon(db: Session, code: str, subtotal: float, lock: bool = False) -> Coupon:
    """Retourne le coupon s'il est utilisable pour ce montant, sinon lève une erreur 400."""
    code = (code or "").strip().upper()
    query = db.query(Coupon).filter(func.upper(Coupon.code) == code)
    if lock:
        query = query.with_for_update()
    coupon = query.first()

    def invalid(msg: str):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=msg)

    if not code or not coupon or not coupon.is_active:
        invalid("Code coupon invalide ou expiré.")
    now = datetime.now()
    if coupon.start_date and coupon.start_date > now:
        invalid("Ce code coupon n'est pas encore actif.")
    if coupon.end_date and coupon.end_date < now:
        invalid("Ce code coupon a expiré.")
    if coupon.max_uses is not None and (coupon.current_uses or 0) >= coupon.max_uses:
        invalid("Ce code coupon a atteint sa limite d'utilisation.")
    if subtotal < (coupon.min_order_amount or 0):
        invalid(
            f"Ce coupon nécessite un minimum d'achat de {coupon.min_order_amount:,.0f} GNF.".replace(",", " ")
        )
    return coupon


def compute_discount(coupon: Optional[Coupon], subtotal: float) -> float:
    if not coupon:
        return 0.0
    if coupon.discount_type == "percent":
        pct = min(max(coupon.discount_value or 0, 0), 100)
        discount = round(subtotal * pct / 100)
    else:
        discount = max(coupon.discount_value or 0, 0)
    return float(min(discount, subtotal))
