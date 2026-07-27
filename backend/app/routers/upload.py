from fastapi import APIRouter, UploadFile, File, HTTPException, status, Depends
from typing import Any
import os
import uuid
from app.routers.deps import active_editor

router = APIRouter(prefix="/upload", tags=["upload"])

UPLOAD_DIR = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), "uploads")
os.makedirs(UPLOAD_DIR, exist_ok=True)

@router.post("/image")
async def upload_image(
    file: UploadFile = File(...),
    current_user: Any = Depends(active_editor)
):
    """
    Upload an image file and return public access URL.
    """
    if not file.content_type or not file.content_type.startswith("image/"):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Le fichier téléversé doit être une image (JPG, PNG, WEBP, etc.)."
        )

    # Extract extension
    filename_orig = file.filename or "image.jpg"
    ext = os.path.splitext(filename_orig)[1].lower()
    if ext not in [".jpg", ".jpeg", ".png", ".webp", ".gif", ".svg"]:
        ext = ".jpg"

    unique_filename = f"{uuid.uuid4().hex}{ext}"
    filepath = os.path.join(UPLOAD_DIR, unique_filename)

    try:
        contents = await file.read()
        with open(filepath, "wb") as f:
            f.write(contents)
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Erreur lors de la sauvegarde du fichier : {str(e)}"
        )

    # Return full image URL
    image_url = f"http://localhost:8000/uploads/{unique_filename}"
    return {"url": image_url, "filename": unique_filename}
