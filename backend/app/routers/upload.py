import logging
import os
import uuid
from typing import Any, Optional

from fastapi import APIRouter, UploadFile, File, HTTPException, status, Depends

from app.core.config import settings
from app.routers.deps import active_editor
from app.services.cloudinary_upload import cloudinary_enabled, upload_to_cloudinary

router = APIRouter(prefix="/upload", tags=["upload"])
logger = logging.getLogger(__name__)

UPLOAD_DIR = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), "uploads")
os.makedirs(UPLOAD_DIR, exist_ok=True)


def detect_image_type(data: bytes) -> Optional[str]:
    """
    Identifie le format réel à partir des premiers octets (on ne se fie ni au nom
    du fichier, ni au Content-Type envoyé par le navigateur). Le SVG est refusé
    car il peut contenir du JavaScript.
    """
    if data.startswith(b"\xff\xd8\xff"):
        return ".jpg"
    if data.startswith(b"\x89PNG\r\n\x1a\n"):
        return ".png"
    if data[:6] in (b"GIF87a", b"GIF89a"):
        return ".gif"
    if data[:4] == b"RIFF" and data[8:12] == b"WEBP":
        return ".webp"
    return None


async def read_upload(file: UploadFile) -> bytes:
    """Lit le fichier envoyé en refusant tout ce qui dépasse la taille maximale."""
    max_bytes = settings.MAX_UPLOAD_SIZE_MB * 1024 * 1024
    contents = await file.read(max_bytes + 1)
    if len(contents) > max_bytes:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail=f"L'image ne doit pas dépasser {settings.MAX_UPLOAD_SIZE_MB} Mo."
        )
    return contents


def store_image(contents: bytes) -> dict:
    """Vérifie que le contenu est une vraie image, la stocke et renvoie {url, filename}."""
    ext = detect_image_type(contents)
    if not ext:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Le fichier doit être une image JPG, PNG, WEBP ou GIF."
        )

    unique_id = uuid.uuid4().hex
    unique_filename = f"{unique_id}{ext}"

    # Stockage durable (Cloudinary) si configuré, sinon disque local
    if cloudinary_enabled():
        url = upload_to_cloudinary(contents, unique_id)
        if not url:
            raise HTTPException(
                status_code=status.HTTP_502_BAD_GATEWAY,
                detail="L'envoi de l'image a échoué. Réessayez dans un instant."
            )
        return {"url": url, "filename": unique_filename}

    if settings.is_production:
        logger.warning("Cloudinary non configuré : l'image est stockée sur le disque local (non durable sur Render).")

    filepath = os.path.join(UPLOAD_DIR, unique_filename)
    try:
        with open(filepath, "wb") as f:
            f.write(contents)
    except OSError:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Erreur lors de la sauvegarde du fichier."
        )

    image_url = f"{settings.BACKEND_PUBLIC_URL.rstrip('/')}/uploads/{unique_filename}"
    return {"url": image_url, "filename": unique_filename}


@router.post("/image")
async def upload_image(
    file: UploadFile = File(...),
    current_user: Any = Depends(active_editor)
):
    """Téléverse une image (JPG, PNG, WEBP, GIF) et renvoie son URL publique."""
    return store_image(await read_upload(file))
