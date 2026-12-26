from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from database import get_db
from models.models import User, Event, Match, EventStatus, AuditLog
from schemas.schemas import EventCreate, EventResponse
from auth.dependencies import get_current_user, require_role

router = APIRouter()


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
