from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from pydantic import BaseModel
from sqlalchemy.orm import Session
from database import get_db
from models.models import User, Event, Match, Deal, SponsorProfile, EventStatus, AuditLog, Proposal, ProposalStatus
from schemas.schemas import EventCreate, EventResponse
from auth.dependencies import get_current_user, require_role

router = APIRouter()


class PublicMatchPreviewRequest(BaseModel):
    domain: str
    audience_size: int = 500
    budget_range: str = "$10K-$25K"
    description: str = ""


def _event_to_response(event: Event) -> EventResponse:
    return EventResponse(
        id=event.id,
        organizer_id=event.organizer_id,
        title=event.title,
        description=event.description,
        domain=event.domain,
        audience_size=event.audience_size,
        budget_range=event.budget_range,
        date=event.date,
        location=event.location,
        status=event.status.value,
        match_count=len(event.matches) if event.matches else 0,
        created_at=event.created_at,
    )


@router.post("", response_model=EventResponse, status_code=status.HTTP_201_CREATED)
def create_event(
    payload: EventCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(["organizer", "admin"])),
):
    event = Event(
        organizer_id=current_user.id,
        title=payload.title,
        description=payload.description,
        domain=payload.domain,
        audience_size=payload.audience_size,
        budget_range=payload.budget_range,
        date=payload.date,
        location=payload.location,
        status=EventStatus.active,
    )
    db.add(event)
    db.commit()
    db.refresh(event)
    return _event_to_response(event)


@router.get("", response_model=List[EventResponse])
def list_events(
    limit: int = 50,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if current_user.role.value == "admin":
        events = db.query(Event).order_by(Event.created_at.desc()).limit(limit).all()
    else:
        events = (
            db.query(Event)
            .filter(Event.organizer_id == current_user.id)
            .order_by(Event.created_at.desc())
            .limit(limit)
            .all()
        )
    return [_event_to_response(e) for e in events]


# ─── Public Marketplace Endpoints (no auth required) ─────────────────────────

@router.get("/public")
def list_public_events(
    q: Optional[str] = Query(default=None, description="Search title, description, or location"),
    domain: Optional[str] = Query(default=None, description="Filter by event domain"),
    limit: int = Query(default=12, ge=1, le=50),
    db: Session = Depends(get_db),
):
    """Public list of live/matched events for the landing page explorer."""
    query = db.query(Event).filter(Event.status.in_([EventStatus.active, EventStatus.matched]))
    if domain and domain.lower() != "all":
        query = query.filter(Event.domain.ilike(f"%{domain.strip()}%"))
    if q and q.strip():
        term = f"%{q.strip()}%"
        query = query.filter(
            Event.title.ilike(term)
            | Event.description.ilike(term)
            | Event.location.ilike(term)
            | Event.domain.ilike(term)
        )
    events = query.order_by(Event.created_at.desc()).limit(limit).all()

    all_domains = sorted(
        {
            d[0]
            for d in db.query(Event.domain)
            .filter(Event.status.in_([EventStatus.active, EventStatus.matched]))
            .all()
            if d[0]
        }
    )

    return {
        "events": [
            {
                "id": e.id,
                "title": e.title,
                "description": e.description,
                "domain": e.domain,
                "audience_size": e.audience_size,
                "budget_range": e.budget_range,
                "date": e.date,
                "location": e.location,
                "status": e.status.value,
                "match_count": len(e.matches) if e.matches else 0,
            }
            for e in events
        ],
        "domains": all_domains,
    }


@router.get("/public/stats")
def get_public_stats(db: Session = Depends(get_db)):
    """Real-time marketplace metrics for the public landing page."""
    live_events = db.query(Event).filter(Event.status.in_([EventStatus.active, EventStatus.matched])).count()
    total_sponsors = db.query(SponsorProfile).count()
    total_matches = db.query(Match).count()
    deals = db.query(Deal).all()
    total_deal_value = sum(float(d.agreed_amount or 0) for d in deals)
    proposals_total = db.query(Proposal).count()
    guardrail_ok = db.query(Proposal).filter(Proposal.guardrail_passed == True).count()  # noqa: E712
    approval_pct = round((guardrail_ok / proposals_total) * 100) if proposals_total else 100

    return {
        "live_events": live_events,
        "total_sponsors": total_sponsors,
        "total_matches": total_matches,
        "total_deal_value": total_deal_value,
        "guardrail_pass_rate": approval_pct,
        "proposals_sent": db.query(Proposal).filter(
            Proposal.status.in_([ProposalStatus.sent, ProposalStatus.responded])
        ).count(),
    }


@router.post("/public/preview-match")
def preview_public_match(payload: PublicMatchPreviewRequest, db: Session = Depends(get_db)):
    """Instant interactive sponsor matchmaker demo backed by real DB sponsors."""
    sponsors = db.query(SponsorProfile).all()
    domain_l = payload.domain.strip().lower()
    desc_tokens = {
        tok for tok in payload.description.lower().replace(",", " ").replace(".", " ").split()
        if len(tok) > 3
    }

    scored = []
    for sp in sponsors:
        score = 52
        reasons = []
        pref = [str(d).lower() for d in (sp.preferred_domains or [])]
        industry_l = (sp.industry or "").lower()
        sp_desc_l = (sp.description or "").lower()
        aud_l = (sp.target_audience or "").lower()

        if any(domain_l in p or p in domain_l for p in pref if p):
            score += 24
            reasons.append(f"Actively sponsors {payload.domain} events")
        elif domain_l and (domain_l in industry_l or domain_l in sp_desc_l):
            score += 18
            reasons.append(f"Strong {payload.domain} industry alignment")
        elif any(k in industry_l for k in ("tech", "software", "cloud", "ai")) and domain_l in ("technology", "ai/ml", "education"):
            score += 14
            reasons.append("Tech ecosystem synergy")

        overlap = [t for t in desc_tokens if t in sp_desc_l or t in industry_l or t in aud_l]
        if overlap:
            score += min(10, len(overlap) * 4)
            reasons.append(f"Keyword match: {', '.join(overlap[:2])}")

        if payload.audience_size >= 500:
            score += 8
            reasons.append(f"High reach ({payload.audience_size:,} attendees)")
        elif payload.audience_size >= 200:
            score += 5
            reasons.append(f"Targeted reach ({payload.audience_size:,} attendees)")

        if sp.sponsorship_budget:
            score += 4
            reasons.append(f"Typical budget: {sp.sponsorship_budget}")

        score = min(98, score)
        scored.append({
            "id": sp.id,
            "company_name": sp.company_name,
            "industry": sp.industry,
            "sponsorship_budget": sp.sponsorship_budget or payload.budget_range,
            "preferred_domains": sp.preferred_domains or [],
            "compatibility_score": score,
            "rationale": " · ".join(reasons[:3]) if reasons else "General sponsorship fit based on active profile",
        })

    scored.sort(key=lambda x: x["compatibility_score"], reverse=True)
    return {"domain": payload.domain, "matches": scored[:5]}


def _applications_for(event_ids: List[str], db: Session) -> dict:
    """Map (event_id, user_id) -> latest sponsor_interest audit log, for the given events."""
    if not event_ids:
        return {}
    logs = (
        db.query(AuditLog)
        .filter(AuditLog.action == "sponsor_interest", AuditLog.entity_id.in_(event_ids))
        .order_by(AuditLog.timestamp.desc())
        .all()
    )
    result = {}
    for log in logs:
        result.setdefault((log.entity_id, log.user_id), log)
    return result


@router.get("/applications")
def list_sponsor_applications(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(["organizer", "admin"])),
):
    """Sponsors who applied directly to this organizer's events (newest first)."""
    q = db.query(Event)
    if current_user.role.value != "admin":
        q = q.filter(Event.organizer_id == current_user.id)
    events = {e.id: e for e in q.all()}
    apps = _applications_for(list(events.keys()), db)

    result = []
    for (event_id, user_id), log in apps.items():
        event = events[event_id]
        match = next((m for m in event.matches if m.sponsor and m.sponsor.user_id == user_id), None)
        extra = log.extra_data or {}
        result.append({
            "event_id": event_id,
            "event_title": event.title,
            "match_id": match.id if match else None,
            "match_status": match.status.value if match else "pending",
            "sponsor_name": extra.get("sponsor_name", ""),
            "sponsor_email": log.user.email if log.user else "",
            "industry": match.sponsor.industry if match and match.sponsor else "",
            "tier": extra.get("tier"),
            "applied_at": log.timestamp.isoformat() if log.timestamp else "",
        })
    result.sort(key=lambda r: r["applied_at"], reverse=True)
    return result


@router.get("/notifications")
def organizer_notifications(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(["organizer", "admin"])),
):
    """Sponsor applications and proposal responses on this organizer's events (newest first)."""
    q = db.query(Event)
    if current_user.role.value != "admin":
        q = q.filter(Event.organizer_id == current_user.id)
    events = {e.id: e for e in q.all()}
    items = []

    for (event_id, _user_id), log in _applications_for(list(events.keys()), db).items():
        extra = log.extra_data or {}
        tier = extra.get("tier")
        items.append({
            "id": f"app-{log.id}",
            "type": "application",
            "title": "New sponsor application",
            "message": f"{extra.get('sponsor_name', 'A sponsor')} applied to sponsor {events[event_id].title}"
                       + (f" ({tier})" if tier else ""),
            "event_id": event_id,
            "accepted": None,
            "timestamp": log.timestamp.isoformat() if log.timestamp else "",
        })

    proposal_ids = [
        p.id for p in db.query(Proposal.id)
        .join(Match, Proposal.match_id == Match.id)
        .filter(Match.event_id.in_(list(events.keys())))
        .all()
    ] if events else []
    if proposal_ids:
        responses = (
            db.query(AuditLog)
            .filter(AuditLog.action == "proposal_response", AuditLog.entity_id.in_(proposal_ids))
            .all()
        )
        for log in responses:
            extra = log.extra_data or {}
            accepted = bool(extra.get("accepted"))
            items.append({
                "id": f"resp-{log.id}",
                "type": "proposal_response",
                "title": "Proposal accepted" if accepted else "Proposal declined",
                "message": f"{extra.get('sponsor_name', 'A sponsor')} "
                           f"{'accepted' if accepted else 'declined'} your proposal for {extra.get('event_title', 'your event')}",
                "event_id": extra.get("event_id"),
                "accepted": accepted,
                "timestamp": log.timestamp.isoformat() if log.timestamp else "",
            })

    items.sort(key=lambda i: i["timestamp"], reverse=True)
    return items[:50]


@router.get("/{event_id}", response_model=EventResponse)
def get_event(
    event_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    event = db.query(Event).filter(Event.id == event_id).first()
    if not event:
        raise HTTPException(status_code=404, detail="Event not found")
    if current_user.role.value not in ("admin",) and event.organizer_id != current_user.id:
        raise HTTPException(status_code=403, detail="Access denied")
    return _event_to_response(event)


@router.get("/{event_id}/matches")
def get_event_matches(
    event_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    event = db.query(Event).filter(Event.id == event_id).first()
    if not event:
        raise HTTPException(status_code=404, detail="Event not found")
    if current_user.role.value not in ("admin",) and event.organizer_id != current_user.id:
        raise HTTPException(status_code=403, detail="Access denied")

    matches = db.query(Match).filter(Match.event_id == event_id).order_by(Match.compatibility_score.desc()).all()
    apps = _applications_for([event_id], db)
    result = []
    for m in matches:
        app = apps.get((event_id, m.sponsor.user_id)) if m.sponsor and m.sponsor.user_id else None
        result.append({
            "id": m.id,
            "sponsor_id": m.sponsor_id,
            "company_name": m.sponsor.company_name if m.sponsor else "",
            "industry": m.sponsor.industry if m.sponsor else "",
            "website": m.sponsor.website if m.sponsor else "",
            "compatibility_score": m.compatibility_score,
            "rationale": m.rationale,
            "status": m.status.value,
            "applied": app is not None,
            "applied_tier": (app.extra_data or {}).get("tier") if app else None,
            "applied_at": app.timestamp.isoformat() if app and app.timestamp else None,
        })
    # Sponsor applications first, then by score
    result.sort(key=lambda r: (not r["applied"], -r["compatibility_score"]))
    return result
