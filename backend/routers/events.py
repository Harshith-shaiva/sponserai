from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from database import get_db
from models.models import User, Event, Match, EventStatus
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
    result = []
    for m in matches:
        result.append({
            "id": m.id,
            "sponsor_id": m.sponsor_id,
            "company_name": m.sponsor.company_name if m.sponsor else "",
            "industry": m.sponsor.industry if m.sponsor else "",
            "website": m.sponsor.website if m.sponsor else "",
            "compatibility_score": m.compatibility_score,
            "rationale": m.rationale,
            "status": m.status.value,
        })
    return result
