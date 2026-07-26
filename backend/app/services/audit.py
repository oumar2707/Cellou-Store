from sqlalchemy.orm import Session
from app.models.audit import AuditLog
from app.models.user import User
import json

def log_action(
    db: Session,
    user: User | None,
    action: str,        # e.g., "CREATE", "UPDATE", "DELETE", "LOGIN", "BLOCK"
    target_type: str,   # e.g., "PRODUCT", "ORDER", "USER", "CUSTOMER"
    target_id: str | int | None = None,
    details: dict | str | None = None
):
    """
    Helper function to record an entry in audit_logs.
    """
    try:
        user_id = user.id if user else None
        user_name = user.full_name if user else "Système"
        
        details_str = None
        if isinstance(details, dict):
            details_str = json.dumps(details, ensure_ascii=False)
        elif isinstance(details, str):
            details_str = details

        audit_entry = AuditLog(
            user_id=user_id,
            user_name=user_name,
            action=action,
            target_type=target_type,
            target_id=str(target_id) if target_id is not None else None,
            details=details_str
        )
        db.add(audit_entry)
        db.commit()
    except Exception as e:
        print(f"Erreur enregistrement AuditLog: {e}")
        db.rollback()
