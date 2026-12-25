from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from database import get_db
from auth.dependencies import get_current_user, require_role
from models.models import User
# AnalyticsAgent imported lazily inside handlers — avoids loading heavy ML libs at startup

router = APIRouter()


@router.get("/organizer/summary")
def organizer_summary(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(["organizer", "admin"])),
):
    """Per-organizer dashboard stats."""
    from agents.analytics import AnalyticsAgent  # lazy import
    return AnalyticsAgent().get_organizer_summary(organizer_id=current_user.id, db=db)


@router.get("/sponsor/summary")
def sponsor_summary(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(["sponsor", "admin"])),
):
    """Per-sponsor dashboard stats."""
    from agents.analytics import AnalyticsAgent  # lazy import
    return AnalyticsAgent().get_sponsor_summary(user_id=current_user.id, db=db)


@router.get("/admin/summary")
def admin_summary(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(["admin"])),
):
    """Platform-wide admin stats."""
    from agents.analytics import AnalyticsAgent  # lazy import
    agent = AnalyticsAgent()
    metrics = agent.get_admin_summary(db=db)
    insights = agent.generate_insights(metrics=metrics, db=db)
    return {**metrics, "insights": insights}


@router.get("/admin/token-usage")
def admin_token_usage(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(["admin"])),
):
    """
    Daily token usage aggregated from audit logs.
    Returns list of {date, tokens, cost} for the last 30 days.
    """
    from sqlalchemy import func, cast, Date
    from models.models import AuditLog
    from datetime import datetime, timedelta

    COST_MAP = {
        "groq/llama3-70b-8192": {"input": 0.00059, "output": 0.00079},
        "groq/mixtral-8x7b-32768": {"input": 0.00024, "output": 0.00024},
        "groq/gemma2-9b-it": {"input": 0.00020, "output": 0.00020},
        "groq/llama-guard-3-8b": {"input": 0.00020, "output": 0.00020},
    }

    since = datetime.utcnow() - timedelta(days=30)
    logs = (
        db.query(AuditLog)
        .filter(
            AuditLog.timestamp >= since,
            AuditLog.action.in_(["discovery_run", "matchmaking_run", "proposal_generated"]),
        )
        .order_by(AuditLog.timestamp)
        .all()
    )

    # Aggregate by date
    daily: dict = {}
    for log in logs:
        date_key = log.timestamp.strftime("%m/%d")
        meta = log.extra_data or {}
        pt = meta.get("prompt_tokens", 0)
        ct = meta.get("completion_tokens", 0)
        model = meta.get("model", "")
        rates = COST_MAP.get(model, {"input": 0.0, "output": 0.0})
        cost = (pt / 1000 * rates["input"]) + (ct / 1000 * rates["output"])

        if date_key not in daily:
            daily[date_key] = {"date": date_key, "tokens": 0, "cost": 0.0}
        daily[date_key]["tokens"] += pt + ct
        daily[date_key]["cost"] = round(daily[date_key]["cost"] + cost, 6)

    return list(daily.values())
