from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from database import get_db
from auth.dependencies import get_current_user, require_role
from models.models import User, Event, Match, Proposal, ProposalStatus, MatchStatus
from schemas.schemas import (
    DiscoveryRequest, MatchmakingRequest, GenerateProposalRequest,
    SponsorProfileResponse, MatchResponse, ProposalResponse,
)
# NOTE: Agent imports are lazy (inside each route handler) to avoid loading
# heavy ML libraries (chromadb, sentence-transformers, litellm) at startup.
from governance.audit import write_audit_log

router = APIRouter()


def _verify_event_ownership(event_id: str, current_user: User, db: Session) -> Event:
    """Ensure event exists and current user owns it (or is admin)."""
    event = db.query(Event).filter(Event.id == event_id).first()
    if not event:
        raise HTTPException(status_code=404, detail="Event not found")
    if current_user.role.value != "admin" and event.organizer_id != current_user.id:
        raise HTTPException(status_code=403, detail="You do not own this event")
    return event


# ─── Discovery ───────────────────────────────────────────────────────────────

@router.post("/discovery", response_model=List[SponsorProfileResponse])
def run_discovery(
    payload: DiscoveryRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(["organizer", "admin"])),
):
    """
    Run the Discovery Agent for an event.
    Discovers 5-8 potential sponsor companies and stores them in the database.
    """
    from agents.discovery import DiscoveryAgent  # lazy import
    event = _verify_event_ownership(payload.event_id, current_user, db)

    agent = DiscoveryAgent()
    profiles = agent.run(event=event, db=db, user_id=current_user.id)

    return profiles


# ─── Matchmaking ─────────────────────────────────────────────────────────────

@router.post("/matchmaking")
def run_matchmaking(
    payload: MatchmakingRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(["organizer", "admin"])),
):
    """
    Run the Matchmaking Agent for an event.
    Scores all known sponsors against the event and returns ranked matches.
    """
    event = _verify_event_ownership(payload.event_id, current_user, db)

    from agents.matchmaking import MatchmakingAgent  # lazy import
    agent = MatchmakingAgent()
    matches = agent.run(event=event, db=db, user_id=current_user.id)

    result = []
    for m in sorted(matches, key=lambda x: x.compatibility_score, reverse=True):
        result.append({
            "id": m.id,
            "event_id": m.event_id,
            "sponsor_id": m.sponsor_id,
            "company_name": m.sponsor.company_name if m.sponsor else "",
            "industry": m.sponsor.industry if m.sponsor else "",
            "website": m.sponsor.website if m.sponsor else "",
            "compatibility_score": m.compatibility_score,
            "rationale": m.rationale,
            "status": m.status.value,
        })
    return result


@router.post("/matchmaking/{match_id}/approve")
def approve_match(
    match_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(["organizer", "admin"])),
):
    """Organizer approves a match (allows proposal generation)."""
    match = db.query(Match).filter(Match.id == match_id).first()
    if not match:
        raise HTTPException(status_code=404, detail="Match not found")

    event = _verify_event_ownership(match.event_id, current_user, db)

    match.status = MatchStatus.approved
    db.commit()

    write_audit_log(
        db=db,
        action="match_approved",
        entity_type="match",
        entity_id=match_id,
        user_id=current_user.id,
    )
    return {"id": match_id, "status": "approved"}


@router.post("/matchmaking/{match_id}/reject")
def reject_match(
    match_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(["organizer", "admin"])),
):
    """Organizer rejects a match."""
    match = db.query(Match).filter(Match.id == match_id).first()
    if not match:
        raise HTTPException(status_code=404, detail="Match not found")

    _verify_event_ownership(match.event_id, current_user, db)

    match.status = MatchStatus.rejected
    db.commit()

    write_audit_log(
        db=db,
        action="match_rejected",
        entity_type="match",
        entity_id=match_id,
        user_id=current_user.id,
    )
    return {"id": match_id, "status": "rejected"}


# ─── Communication ───────────────────────────────────────────────────────────

@router.post("/communication/generate")
def generate_proposal(
    payload: GenerateProposalRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(["organizer", "admin"])),
):
    """
    Generate a sponsorship proposal draft for an approved match.
    Saved as pending_approval — requires organizer to explicitly approve before sending.
    """
    from agents.communication import CommunicationAgent  # lazy import
    match = db.query(Match).filter(Match.id == payload.match_id).first()
    if not match:
        raise HTTPException(status_code=404, detail="Match not found")

    _verify_event_ownership(match.event_id, current_user, db)

    agent = CommunicationAgent()
    proposal = agent.generate_proposal(match=match, db=db, user_id=current_user.id)

    return {
        "id": proposal.id,
        "match_id": proposal.match_id,
        "subject": proposal.subject,
        "content": proposal.content,
        "status": proposal.status.value,
        "guardrail_passed": proposal.guardrail_passed,
        "created_at": proposal.created_at,
    }


@router.post("/communication/approve/{proposal_id}")
def approve_proposal(
    proposal_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(["organizer", "admin"])),
):
    """
    Human-in-the-loop approval gate. Organizer approves → email is sent.
    """
    from agents.communication import CommunicationAgent  # lazy import
    proposal = db.query(Proposal).filter(Proposal.id == proposal_id).first()
    if not proposal:
        raise HTTPException(status_code=404, detail="Proposal not found")

    if proposal.status not in (ProposalStatus.pending_approval, ProposalStatus.draft):
        raise HTTPException(
            status_code=400,
            detail=f"Proposal is already {proposal.status.value} and cannot be approved again",
        )

    _verify_event_ownership(proposal.match.event_id, current_user, db)

    agent = CommunicationAgent()
    sent_proposal = agent.approve_and_send(proposal=proposal, db=db, user_id=current_user.id)

    return {
        "id": sent_proposal.id,
        "status": sent_proposal.status.value,
        "sent_at": sent_proposal.sent_at,
    }


@router.post("/communication/reject/{proposal_id}")
def reject_proposal(
    proposal_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(["organizer", "admin"])),
):
    """Organizer rejects a proposal draft (not sent)."""
    proposal = db.query(Proposal).filter(Proposal.id == proposal_id).first()
    if not proposal:
        raise HTTPException(status_code=404, detail="Proposal not found")

    _verify_event_ownership(proposal.match.event_id, current_user, db)

    proposal.status = ProposalStatus.rejected
    db.commit()

    write_audit_log(
        db=db,
        action="proposal_rejected_by_organizer",
        entity_type="proposal",
        entity_id=proposal_id,
        user_id=current_user.id,
    )
    return {"id": proposal_id, "status": "rejected"}


@router.post("/communication/followup/{proposal_id}")
def generate_followup(
    proposal_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(["organizer", "admin"])),
):
    """Generate a follow-up email for a sent proposal with no response."""
    from agents.communication import CommunicationAgent  # lazy import
    proposal = db.query(Proposal).filter(Proposal.id == proposal_id).first()
    if not proposal:
        raise HTTPException(status_code=404, detail="Proposal not found")

    if proposal.status != ProposalStatus.sent:
        raise HTTPException(status_code=400, detail="Follow-up can only be generated for sent proposals")

    _verify_event_ownership(proposal.match.event_id, current_user, db)

    agent = CommunicationAgent()
    followup = agent.generate_followup(proposal=proposal, db=db, user_id=current_user.id)

    return {
        "id": followup.id,
        "match_id": followup.match_id,
        "subject": followup.subject,
        "content": followup.content,
        "status": followup.status.value,
        "created_at": followup.created_at,
    }


@router.get("/communication/proposals")
def get_organizer_proposals(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(["organizer", "admin"])),
):
    """Return all proposals for the current organizer's events."""
    if current_user.role.value == "admin":
        proposals = db.query(Proposal).order_by(Proposal.created_at.desc()).limit(100).all()
    else:
        event_ids = [
            e.id for e in db.query(Event.id).filter(Event.organizer_id == current_user.id).all()
        ]
        match_ids = [
            m.id for m in db.query(Match.id).filter(Match.event_id.in_(event_ids)).all()
        ] if event_ids else []
        proposals = (
            db.query(Proposal)
            .filter(Proposal.match_id.in_(match_ids))
            .order_by(Proposal.created_at.desc())
            .all()
        ) if match_ids else []

    result = []
    for p in proposals:
        match = p.match
        event = match.event if match else None
        sponsor = match.sponsor if match else None
        result.append({
            "id": p.id,
            "match_id": p.match_id,
            "event_title": event.title if event else "",
            "company_name": sponsor.company_name if sponsor else "",
            "subject": p.subject,
            "content": p.content,
            "status": p.status.value,
            "guardrail_passed": p.guardrail_passed,
            "created_at": p.created_at,
            "sent_at": p.sent_at,
        })
    return result
