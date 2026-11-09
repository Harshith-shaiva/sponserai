from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db
from models.models import User, SponsorProfile, Proposal, ProposalStatus
from schemas.schemas import SponsorProfileCreate, SponsorProfileResponse
from auth.dependencies import get_current_user, require_role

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
