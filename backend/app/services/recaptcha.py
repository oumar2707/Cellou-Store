import logging
from typing import Optional

import requests
from app.core.config import settings

logger = logging.getLogger(__name__)
_warned = False


def verify_recaptcha(token: Optional[str]) -> bool:
    """
    Vérifie un jeton reCAPTCHA v3 auprès de Google.
    Sans RECAPTCHA_SECRET configuré, la vérification est désactivée (les formulaires
    restent protégés par la limitation de débit par IP).
    """
    global _warned
    secret = settings.RECAPTCHA_SECRET
    if not secret:
        if settings.is_production and not _warned:
            logger.warning("RECAPTCHA_SECRET non configuré : protection anti-spam reCAPTCHA désactivée.")
            _warned = True
        return True

    if not token:
        return False

    try:
        response = requests.post(
            "https://www.google.com/recaptcha/api/siteverify",
            data={"secret": secret, "response": token},
            timeout=5
        )
        result = response.json()
        return bool(result.get("success")) and result.get("score", 0.0) >= 0.5
    except Exception as e:
        logger.error("Erreur de vérification reCAPTCHA : %s", e)
        return False
