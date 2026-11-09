"""
Audit trail utility — writes every agent action and human approval to AuditLog table.
"""
from datetime import datetime
from typing import Optional
from sqlalchemy.orm import Session
from models.models import AuditLog


def write_audit_log(
    db: Session,
    action: str,
    entity_type: str,
    entity_id: str,
    metadata: Optional[dict] = None,
    user_id: Optional[str] = None,
) -> AuditLog:
    """
    Write a single audit log entry.

    Args:
        db: SQLAlchemy session
        action: e.g. 'discovery_run', 'proposal_approved', 'admin_override'
        entity_type: e.g. 'event', 'match', 'proposal'
        entity_id: UUID of the affected entity
        metadata: Optional dict with agent name, model, tokens, cost, etc.
        user_id: ID of the user who triggered the action (None for system actions)
    """
    entry = AuditLog(
        user_id=user_id,
        action=action,
        entity_type=entity_type,
        entity_id=entity_id,
        timestamp=datetime.utcnow(),
        extra_data=metadata or {},
    )
    db.add(entry)
    db.commit()
    return entry
