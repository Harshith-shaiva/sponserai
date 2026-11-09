from typing import Optional
from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import desc

from database import get_db
from auth.dependencies import require_role
from models.models import User, AuditLog, Match, Proposal, MatchStatus, ProposalStatus
from governance.audit import write_audit_log

router = APIRouter()


# ─── Audit Log ───────────────────────────────────────────────────────────────

@router.get("/audit-log")
def get_audit_log(
    page: int = Query(default=1, ge=1),
    limit: int = Query(default=50, le=200),
    entity_type: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(["admin"])),
):
    """Paginated, filterable audit log for admin view."""
    query = db.query(AuditLog)
    if entity_type:
        query = query.filter(AuditLog.entity_type == entity_type)

    total = query.count()
    logs = (
        query.order_by(desc(AuditLog.timestamp))
        .offset((page - 1) * limit)
        .limit(limit)
        .all()
    )

    result = []
    for log in logs:
        result.append({
            "id": log.id,
            "user_email": log.user.email if log.user else "system",
            "action": log.action,
            "entity_type": log.entity_type,
            "entity_id": log.entity_id,
            "timestamp": log.timestamp,
            "metadata": log.extra_data,
        })

    return {"total": total, "page": page, "limit": limit, "logs": result}


# ─── Observability ────────────────────────────────────────────────────────────

@router.get("/observability")
def get_observability(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(["admin"])),
):
    """
    Returns recent agent trace summary from local AuditLog table.
    Provides token cost estimates based on Groq pricing.
    """
    # Cost per 1K tokens (Groq rates)
    COST_MAP = {
        "groq/llama3-70b-8192": {"input": 0.00059, "output": 0.00079},
        "groq/mixtral-8x7b-32768": {"input": 0.00024, "output": 0.00024},
        "groq/gemma2-9b-it": {"input": 0.00020, "output": 0.00020},
        "groq/llama-guard-3-8b": {"input": 0.00020, "output": 0.00020},
    }

    logs = (
        db.query(AuditLog)
        .filter(AuditLog.action.in_(["discovery_run", "matchmaking_run", "proposal_generated", "guardrail_rejected"]))
        .order_by(desc(AuditLog.timestamp))
        .limit(50)
        .all()
    )

    traces = []
    total_cost = 0.0

    for log in logs:
        meta = log.extra_data or {}
        model = meta.get("model", "")
        prompt_tokens = meta.get("prompt_tokens", 0)
        completion_tokens = meta.get("completion_tokens", 0)

        cost = 0.0
        if model in COST_MAP:
            rates = COST_MAP[model]
            cost = (prompt_tokens / 1000 * rates["input"]) + (completion_tokens / 1000 * rates["output"])
        total_cost += cost

        traces.append({
            "id": log.id,
            "action": log.action,
            "entity_type": log.entity_type,
            "entity_id": log.entity_id,
            "model": model,
            "prompt_tokens": prompt_tokens,
            "completion_tokens": completion_tokens,
            "cost_usd": round(cost, 6),
            "timestamp": log.timestamp,
        })

    return {
        "traces": traces,
        "total_cost_usd": round(total_cost, 4),
        "total_agent_calls": len(traces),
    }


# ─── Admin Overrides ─────────────────────────────────────────────────────────

@router.post("/override/match/{match_id}")
def override_match(
    match_id: str,
    action: str = Query(..., pattern="^(approve|reject)$"),
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(["admin"])),
):
    """Admin force-approve or force-reject any match."""
    match = db.query(Match).filter(Match.id == match_id).first()
    if not match:
        raise HTTPException(status_code=404, detail="Match not found")

    match.status = MatchStatus.approved if action == "approve" else MatchStatus.rejected
    db.commit()

    write_audit_log(
        db=db,
        action=f"admin_override_match_{action}",
        entity_type="match",
        entity_id=match_id,
        user_id=current_user.id,
        metadata={"override_by": current_user.email},
    )
    return {"id": match_id, "status": match.status.value, "overridden_by": current_user.email}


@router.post("/override/proposal/{proposal_id}")
def override_proposal(
    proposal_id: str,
    action: str = Query(..., pattern="^(approve|reject)$"),
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(["admin"])),
):
    """Admin force-approve (send) or force-reject any proposal."""
    from agents.communication import CommunicationAgent

    proposal = db.query(Proposal).filter(Proposal.id == proposal_id).first()
    if not proposal:
        raise HTTPException(status_code=404, detail="Proposal not found")

    if action == "approve":
        agent = CommunicationAgent()
        proposal = agent.approve_and_send(proposal=proposal, db=db, user_id=current_user.id)
        status_val = proposal.status.value
    else:
        proposal.status = ProposalStatus.rejected
        db.commit()
        status_val = "rejected"

    write_audit_log(
        db=db,
        action=f"admin_override_proposal_{action}",
        entity_type="proposal",
        entity_id=proposal_id,
        user_id=current_user.id,
        metadata={"override_by": current_user.email},
    )
    return {"id": proposal_id, "status": status_val, "overridden_by": current_user.email}


# ─── Users list ──────────────────────────────────────────────────────────────

@router.get("/users")
def list_users(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(["admin"])),
):
    """List all registered users (admin only)."""
    users = db.query(User).order_by(desc(User.created_at)).all()
    return [
        {
            "id": u.id,
            "email": u.email,
            "full_name": u.full_name,
            "role": u.role.value,
            "is_active": u.is_active,
            "created_at": u.created_at,
        }
        for u in users
    ]
