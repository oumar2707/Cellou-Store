import requests
from app.core.config import settings

def verify_recaptcha(token: str) -> bool:
    """
    Verify reCAPTCHA v3 token using Google's API.
    Bypasses verification if RECAPTCHA_SECRET is not configured.
    """
    secret = settings.RECAPTCHA_SECRET
    if not secret:
        # Bypassed in development if not configured
        print("reCAPTCHA validation bypassed (no secret key configured).")
        return True

    if not token:
        return False

    try:
        url = "https://www.google.com/recaptcha/api/siteverify"
        response = requests.post(
            url,
            data={"secret": secret, "response": token},
            timeout=5
        )
        result = response.json()
        return result.get("success", False) and result.get("score", 0.0) >= 0.5
    except Exception as e:
        print(f"Error during reCAPTCHA verification: {e}")
        return False
