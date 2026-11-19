import html
import logging
import os
import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from typing import Any

import resend

from app.core.config import settings

logger = logging.getLogger(__name__)


def esc(value: Any) -> str:
    """Échappe une valeur saisie par un utilisateur avant insertion dans un e-mail HTML."""
    if value is None:
        return ""
    return html.escape(str(value), quote=True)


def _clean_header(value: str) -> str:
    # Empêche l'injection d'en-têtes (retours à la ligne dans le sujet)
    return " ".join(str(value).split())[:200]


def send_email(to_email: str, subject: str, html_content: str) -> bool:
    """
    Envoie un e-mail via Resend, ou via SMTP en secours.
    En développement, sans configuration, l'e-mail est affiché dans la console.
    """
    subject = _clean_header(subject)

    # 1. Resend
    if settings.RESEND_API_KEY:
        try:
            resend.api_key = settings.RESEND_API_KEY
            resend.Emails.send({
                "from": settings.EMAILS_FROM_EMAIL,
                "to": to_email,
                "subject": subject,
                "html": html_content,
            })
            return True
        except Exception as e:
            logger.error("Erreur Resend : %s", e)

    # 2. SMTP
    smtp_host = os.getenv("SMTP_HOST")
    smtp_port = os.getenv("SMTP_PORT")
    smtp_user = os.getenv("SMTP_USER")
    smtp_password = os.getenv("SMTP_PASSWORD")

    if smtp_host and smtp_user:
        try:
            msg = MIMEMultipart()
            msg["From"] = settings.EMAILS_FROM_EMAIL
            msg["To"] = to_email
            msg["Subject"] = subject
            msg.attach(MIMEText(html_content, "html"))

            with smtplib.SMTP(smtp_host, int(smtp_port or 587), timeout=10) as server:
                server.starttls()
                server.login(smtp_user, smtp_password or "")
                server.sendmail(settings.EMAILS_FROM_EMAIL, to_email, msg.as_string())
            return True
        except Exception as e:
            logger.error("Erreur SMTP : %s", e)

    # 3. Aucun fournisseur configuré
    if settings.is_production:
        # Ne jamais écrire le contenu (liens de réinitialisation...) dans les logs de prod
        logger.error("Aucun fournisseur d'e-mail configuré : e-mail '%s' non envoyé.", subject)
        return False

    print("\n--- [EMAIL (MODE DEV, NON ENVOYÉ)] ---")
    print(f"To: {to_email}")
    print(f"Subject: {subject}")
    print(html_content)
    print("--------------------------------------\n")
    return True
