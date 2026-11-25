"""
Envoi d'images vers Cloudinary (offre gratuite), via l'API REST signée.

Indispensable sur un hébergement dont le disque est effacé à chaque redémarrage
(ex. plan gratuit de Render) : sans cela, les images téléversées disparaîtraient.
"""
import hashlib
import logging
import time
from typing import Optional

import requests

from app.core.config import settings

logger = logging.getLogger(__name__)

FOLDER = "cellou-store"


def cloudinary_enabled() -> bool:
    return bool(settings.CLOUDINARY_CLOUD_NAME and settings.CLOUDINARY_API_KEY and settings.CLOUDINARY_API_SECRET)


def upload_to_cloudinary(contents: bytes, public_id: str) -> Optional[str]:
    """Renvoie l'URL HTTPS de l'image, ou None en cas d'échec."""
    timestamp = str(int(time.time()))
    params = {"folder": FOLDER, "public_id": public_id, "timestamp": timestamp}
    to_sign = "&".join(f"{k}={params[k]}" for k in sorted(params)) + settings.CLOUDINARY_API_SECRET
    signature = hashlib.sha1(to_sign.encode("utf-8")).hexdigest()
    try:
        resp = requests.post(
            f"https://api.cloudinary.com/v1_1/{settings.CLOUDINARY_CLOUD_NAME}/image/upload",
            data={**params, "api_key": settings.CLOUDINARY_API_KEY, "signature": signature},
            files={"file": (public_id, contents)},
            timeout=30,
        )
        resp.raise_for_status()
        return resp.json().get("secure_url")
    except Exception as e:
        logger.error("Échec de l'envoi vers Cloudinary : %s", e)
        return None
