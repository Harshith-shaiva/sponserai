from typing import Optional
from fastapi import APIRouter, Body, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db
from models.models import (
    User, SponsorProfile, Proposal, ProposalStatus, Event, EventStatus, AuditLog,
    Match, MatchStatus,
)
from schemas.schemas import SponsorProfileCreate, SponsorProfileResponse
from auth.dependencies import get_current_user, require_role
from datetime import datetime

router = APIRouter()


@router.get("/profile", response_model=SponsorProfileResponse)
def get_sponsor_profile(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(["sponsor"])),
):
    profile = db.query(SponsorProfile).filter(SponsorProfile.user_id == current_user.id).first()
    if not profile:
        raise HTTPException(status_code=404, detail="Sponsor profile not found")
    return profile


@router.put("/profile", response_model=SponsorProfileResponse)
def update_sponsor_profile(
    payload: SponsorProfileCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(["sponsor"])),
):
    profile = db.query(SponsorProfile).filter(SponsorProfile.user_id == current_user.id).first()
    if not profile:
        # Create on first save
        profile = SponsorProfile(user_id=current_user.id, is_registered=True)
        db.add(profile)

    profile.company_name = payload.company_name
    profile.industry = payload.industry
    profile.target_audience = payload.target_audience
    profile.sponsorship_budget = payload.sponsorship_budget
    profile.preferred_domains = payload.preferred_domains
    profile.website = payload.website
    profile.description = payload.description
    db.commit()
    db.refresh(profile)
    return profile


@router.get("/proposals")
def get_sponsor_proposals(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(["sponsor"])),
):
    """Return all proposals sent to this sponsor."""
    profile = db.query(SponsorProfile).filter(SponsorProfile.user_id == current_user.id).first()
    if not profile:
        return []

    proposals = (
        db.query(Proposal)
        .join(Proposal.match)
        .filter(Proposal.match.has(sponsor_id=profile.id))
        .filter(Proposal.status.in_([ProposalStatus.sent, ProposalStatus.responded]))
        .order_by(Proposal.created_at.desc())
        .all()
    )

    result = []
    for p in proposals:
        match = p.match
        event = match.event if match else None
        organizer = event.organizer if event else None
        result.append({
            "id": p.id,
            "event_title": event.title if event else "",
            "organizer_name": organizer.full_name if organizer else "",
            "event_domain": event.domain if event else "",
            "event_date": event.date if event else "",
            "content": p.content,
            "status": p.status.value,
            "created_at": p.created_at,
        })
    return result


@router.get("/events/{event_id}")
def get_sponsorable_event(
    event_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(["sponsor"])),
):
    """Return full detail of a single sponsorable event."""
    event = db.query(Event).filter(Event.id == event_id).first()
    if not event:
        raise HTTPException(status_code=404, detail="Event not found")
    organizer = event.organizer
    return {
        "id": event.id,
        "title": event.title,
        "description": event.description,
        "domain": event.domain,
        "audience_size": event.audience_size,
        "budget_range": event.budget_range,
        "date": event.date,
        "location": event.location,
        "status": event.status.value,
        "match_count": len(event.matches) if event.matches else 0,
        "organizer_name": organizer.full_name if organizer else "",
        "organizer_email": organizer.email if organizer else "",
        "created_at": event.created_at.isoformat() if event.created_at else "",
    }


@router.post("/events/{event_id}/interest")
def express_interest(
    event_id: str,
    payload: Optional[dict] = Body(default=None),
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(["sponsor"])),
):
    """
    Sponsor applies to sponsor an event.
    Creates a pending Match on the event (so the organizer sees it on the event
    dashboard) and records an audit entry flagging it as a sponsor application.
    """
    event = db.query(Event).filter(Event.id == event_id).first()
    if not event:
        raise HTTPException(status_code=404, detail="Event not found")

    # Make sure the sponsor has a profile to attach the match to
    profile = db.query(SponsorProfile).filter(SponsorProfile.user_id == current_user.id).first()
    if not profile:
        profile = SponsorProfile(
            user_id=current_user.id,
            company_name=current_user.full_name,
            industry="Not specified",
            is_registered=True,
        )
        db.add(profile)
        db.flush()

    tier = (payload or {}).get("tier")

    match = db.query(Match).filter(Match.event_id == event_id, Match.sponsor_id == profile.id).first()
    already_applied = (
        db.query(AuditLog)
        .filter(
            AuditLog.action == "sponsor_interest",
            AuditLog.entity_id == event_id,
            AuditLog.user_id == current_user.id,
        )
        .first()
        is not None
    )
    if already_applied and match:
        return {
            "message": "You have already applied to this event.",
            "event_title": event.title,
            "organizer_name": event.organizer.full_name if event.organizer else "",
            "already_applied": True,
        }

    if not match:
        in_domain = event.domain in (profile.preferred_domains or [])
        match = Match(
            event_id=event_id,
            sponsor_id=profile.id,
            compatibility_score=90.0 if in_domain else 75.0,
            rationale=(
                f"{profile.company_name} applied directly to sponsor this event"
                + (f" as a {tier}." if tier else ".")
            ),
            status=MatchStatus.pending,
        )
        db.add(match)

    db.add(AuditLog(
        user_id=current_user.id,
        action="sponsor_interest",
        entity_type="event",
        entity_id=event_id,
        timestamp=datetime.utcnow(),
        extra_data={
            "sponsor_name": profile.company_name,
            "event_title": event.title,
            "tier": tier,
        },
    ))
    db.commit()
    return {
        "message": "Application sent. The event organizer will see it on their event dashboard.",
        "event_title": event.title,
        "organizer_name": event.organizer.full_name if event.organizer else "",
        "already_applied": False,
    }


@router.get("/events")
def get_sponsorable_events(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(["sponsor"])),
):
    """Return all active/matched events that are open for sponsorship."""
    from models.models import Event, EventStatus
    events = (
        db.query(Event)
        .filter(Event.status.in_([EventStatus.active, EventStatus.matched]))
        .order_by(Event.created_at.desc())
        .all()
    )
    result = []
    for e in events:
        organizer = e.organizer
        result.append({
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
            "organizer_name": organizer.full_name if organizer else "",
            "created_at": e.created_at.isoformat() if e.created_at else "",
        })
    return result


@router.post("/proposals/{proposal_id}/respond")
def respond_to_proposal(
    proposal_id: str,
    payload: dict,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(["sponsor"])),
):
    proposal = db.query(Proposal).filter(Proposal.id == proposal_id).first()
    if not proposal:
        raise HTTPException(status_code=404, detail="Proposal not found")

    proposal.status = ProposalStatus.responded
    db.commit()
    return {"message": "Response recorded", "accepted": payload.get("accepted", False)}
