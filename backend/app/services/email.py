import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from app.core.config import settings
import resend

def send_email(to_email: str, subject: str, html_content: str) -> bool:
    """
    Send an email. Supports Resend API and standard SMTP.
    Falls back to console printing in local development.
    """
    # 1. Try Resend
    if settings.RESEND_API_KEY:
        try:
            print("Sending email via Resend...")
            resend.api_key = settings.RESEND_API_KEY
            params = {
                "from": settings.EMAILS_FROM_EMAIL,
                "to": to_email,
                "subject": subject,
                "html": html_content
            }
            resend.Emails.send(params)
            return True
        except Exception as e:
            print(f"Resend error: {e}")
            # fall through to SMTP or log

    # 2. Check if SMTP configuration environment variables exist (fallback)
    smtp_host = os.getenv("SMTP_HOST")
    smtp_port = os.getenv("SMTP_PORT")
    smtp_user = os.getenv("SMTP_USER")
    smtp_password = os.getenv("SMTP_PASSWORD")

    if smtp_host and smtp_user:
        try:
            print("Sending email via SMTP...")
            msg = MIMEMultipart()
            msg["From"] = settings.EMAILS_FROM_EMAIL
            msg["To"] = to_email
            msg["Subject"] = subject
            msg.attach(MIMEText(html_content, "html"))

            server = smtplib.SMTP(smtp_host, int(smtp_port or 587))
            server.starttls()
            server.login(smtp_user, smtp_password or "")
            server.sendmail(settings.EMAILS_FROM_EMAIL, to_email, msg.as_string())
            server.quit()
            return True
        except Exception as e:
            print(f"SMTP error: {e}")

    # 3. Fallback: Log in console
    print("\n--- [EMAIL SENT (DEV MODE)] ---")
    print(f"To: {to_email}")
    print(f"Subject: {subject}")
    print("Content:")
    print(html_content)
    print("--------------------------------\n")
    return True

import os # Required for getenv
