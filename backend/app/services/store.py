"""Informations de la boutique : paramètres de l'admin, sinon valeurs de configuration."""
from sqlalchemy.orm import Session

from app.core.config import settings
from app.models.setting import SiteSetting

# Clés enregistrées par Admin > Paramètres (identiques à celles du frontend)
_KEYS = {
    "address": "store_address",
    "phone": "store_phone",
    "phone_secondary": "store_phone_secondary",
    "whatsapp": "store_whatsapp",
    "telegram": "store_telegram",
    "email": "store_email",
    "hours": "store_hours",
}


def store_info(db: Session) -> dict:
    info = {
        "name": settings.PROJECT_NAME,
        "slogan": settings.STORE_SLOGAN,
        "city": settings.DEFAULT_CITY,
        "address": settings.DEFAULT_ADDRESS,
        "phone": settings.DEFAULT_PHONE,
        "phone_secondary": settings.DEFAULT_PHONE_SECONDARY,
        "whatsapp": settings.DEFAULT_WHATSAPP,
        "telegram": settings.DEFAULT_TELEGRAM,
        "email": settings.DEFAULT_EMAIL,
        "hours": settings.DEFAULT_HOURS,
    }
    try:
        rows = db.query(SiteSetting).filter(SiteSetting.key.in_(list(_KEYS.values()))).all()
        saved = {r.key: r.value for r in rows}
        for field, key in _KEYS.items():
            value = (saved.get(key) or "").strip()
            if value:
                info[field] = value
    except Exception:
        # Base indisponible : valeurs de configuration
        pass
    return info
