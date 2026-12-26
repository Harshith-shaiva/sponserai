import json
import time
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from sqlalchemy.orm import Session

from database import get_db
from auth.dependencies import get_current_user, require_role
from models.models import User, Event, Match, Proposal, ProposalStatus, MatchStatus, Deal, SponsorProfile, AuditLog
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


def _template_proposal(match: Match) -> Proposal:
    """Plain-text proposal used when the AI agent is unavailable (e.g. no LLM key)."""
    event, sponsor = match.event, match.sponsor
    subject = f"Sponsorship Opportunity: {event.title}"
    body = (
        f"Dear {sponsor.company_name} team,\n\n"
        f"We would like to invite you to sponsor {event.title}, a {event.domain} event "
        f"on {event.date} in {event.location}, with an expected audience of {event.audience_size:,}.\n\n"
        f"{event.description}\n\n"
        f"Sponsorship budget range: {event.budget_range}.\n"
        f"Benefits include brand visibility across the event, logo placement, and direct access "
        f"to an engaged audience aligned with {sponsor.industry}.\n\n"
        f"Please accept or decline this proposal from your SponsorAI inbox and we will follow up "
        f"to finalise the details.\n\nBest regards,\n{event.organizer.full_name if event.organizer else 'The organizing team'}"
    )
    return Proposal(
        match_id=match.id, subject=subject, content=body,
        status=ProposalStatus.pending_approval, guardrail_passed=True,
    )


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

    try:
        agent = CommunicationAgent()
        proposal = agent.generate_proposal(match=match, db=db, user_id=current_user.id)
    except Exception:
        # AI agent unavailable (no/invalid LLM key) — fall back to a template draft
        db.rollback()
        proposal = _template_proposal(match)
        db.add(proposal)
        db.commit()
        db.refresh(proposal)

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

    responses = {}
    if proposals:
        logs = (
            db.query(AuditLog)
            .filter(AuditLog.action == "proposal_response", AuditLog.entity_id.in_([p.id for p in proposals]))
            .order_by(AuditLog.timestamp.asc())
            .all()
        )
        responses = {log.entity_id: log for log in logs}

    result = []
    for p in proposals:
        match = p.match
        resp = responses.get(p.id)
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
            "response": (
                None if not resp else ("accepted" if (resp.extra_data or {}).get("accepted") else "declined")
            ),
            "responded_at": resp.timestamp if resp else None,
        })
    return result


# ─── Live SSE Agent Pipeline Streaming ───────────────────────────────────────

def _sse(event_type: str, payload: dict) -> str:
    return f"event: {event_type}\ndata: {json.dumps(payload)}\n\n"


@router.get("/pipeline/stream/{event_id}")
def stream_agent_pipeline(
    event_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(["organizer", "admin"])),
):
    """Stream live step-by-step Discovery -> Matchmaking progress via Server-Sent Events."""
    event = _verify_event_ownership(event_id, current_user, db)

    def generator():
        yield _sse("progress", {
            "stage": "init",
            "progress": 5,
            "message": f"Initialized AI pipeline for '{event.title}' ({event.domain})",
        })

        # Stage 1: Discovery
        yield _sse("progress", {
            "stage": "discovery",
            "progress": 20,
            "message": "Running Discovery Agent to locate relevant sponsors…",
        })
        discovered_count = 0
        try:
            from agents.discovery import DiscoveryAgent
            profiles = DiscoveryAgent().run(event=event, db=db, user_id=current_user.id)
            discovered_count = len(profiles)
            yield _sse("progress", {
                "stage": "discovery_done",
                "progress": 50,
                "count": discovered_count,
                "message": f"Discovery complete — {discovered_count} sponsor profile(s) ready in database.",
            })
        except Exception as exc:
            db.rollback()
            existing = db.query(SponsorProfile).count()
            discovered_count = existing
            yield _sse("progress", {
                "stage": "discovery_fallback",
                "progress": 48,
                "count": existing,
                "message": f"Live LLM discovery unavailable ({type(exc).__name__}); continuing with {existing} indexed sponsors.",
            })

        # Stage 2: Matchmaking
        yield _sse("progress", {
            "stage": "matchmaking",
            "progress": 68,
            "message": "Running Vector + Reasoning Matchmaking across sponsor profiles…",
        })
        matches_payload = []
        try:
            from agents.matchmaking import MatchmakingAgent
            matches = MatchmakingAgent().run(event=event, db=db, user_id=current_user.id)
            for m in sorted(matches, key=lambda x: x.compatibility_score, reverse=True):
                matches_payload.append({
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
            yield _sse("progress", {
                "stage": "matchmaking_done",
                "progress": 90,
                "count": len(matches_payload),
                "message": f"Matchmaking complete — ranked {len(matches_payload)} sponsor match(es).",
            })
        except Exception:
            db.rollback()
            existing_matches = (
                db.query(Match)
                .filter(Match.event_id == event.id)
                .order_by(Match.compatibility_score.desc())
                .all()
            )
            if not existing_matches:
                # Deterministic fallback scoring so the pipeline completes gracefully even without GROQ_API_KEY
                sponsors = db.query(SponsorProfile).limit(8).all()
                domain_l = (event.domain or "").lower()
                for sp in sponsors:
                    pref = [str(d).lower() for d in (sp.preferred_domains or [])]
                    score = 62.0
                    if any(domain_l in p or p in domain_l for p in pref if p):
                        score += 22.0
                    elif domain_l in (sp.industry or "").lower():
                        score += 16.0
                    if event.audience_size >= 400:
                        score += 8.0
                    score = min(96.0, score)
                    m = Match(
                        event_id=event.id,
                        sponsor_id=sp.id,
                        compatibility_score=score,
                        rationale=f"Matched via domain alignment ({event.domain}) and sponsor profile fit ({sp.industry}).",
                        status=MatchStatus.pending,
                    )
                    db.add(m)
                db.commit()
                existing_matches = (
                    db.query(Match)
                    .filter(Match.event_id == event.id)
                    .order_by(Match.compatibility_score.desc())
                    .all()
                )
            for m in existing_matches:
                matches_payload.append({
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
            yield _sse("progress", {
                "stage": "matchmaking_fallback",
                "progress": 90,
                "count": len(matches_payload),
                "message": f"Ranked {len(matches_payload)} sponsor match(es) using profile similarity fallback.",
            })

        time.sleep(0.15)
        yield _sse("complete", {
            "stage": "complete",
            "progress": 100,
            "discovered": discovered_count,
            "matches": matches_payload,
            "message": f"Pipeline finished with {len(matches_payload)} ranked sponsor match(es).",
        })

    return StreamingResponse(
        generator(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no",
        },
    )


# ─── AI Sponsorship Copilot Chat ─────────────────────────────────────────────

class CopilotRequest(BaseModel):
    message: str
    page_context: Optional[str] = None


def _build_role_context(user: User, db: Session) -> dict:
    role = user.role.value
    if role == "admin":
        events = db.query(Event).all()
        matches = db.query(Match).all()
        proposals = db.query(Proposal).all()
        deals = db.query(Deal).all()
    elif role == "organizer":
        events = db.query(Event).filter(Event.organizer_id == user.id).all()
        event_ids = [e.id for e in events]
        matches = db.query(Match).filter(Match.event_id.in_(event_ids)).all() if event_ids else []
        match_ids = [m.id for m in matches]
        proposals = db.query(Proposal).filter(Proposal.match_id.in_(match_ids)).all() if match_ids else []
        deals = db.query(Deal).filter(Deal.match_id.in_(match_ids)).all() if match_ids else []
    else:
        events = db.query(Event).filter(Event.status.in_([EventStatus.active, EventStatus.matched])).all()
        sp = db.query(SponsorProfile).filter(SponsorProfile.user_id == user.id).first()
        matches = db.query(Match).filter(Match.sponsor_id == sp.id).all() if sp else []
        match_ids = [m.id for m in matches]
        proposals = db.query(Proposal).filter(Proposal.match_id.in_(match_ids)).all() if match_ids else []
        deals = db.query(Deal).filter(Deal.match_id.in_(match_ids)).all() if match_ids else []

    top_matches = sorted(matches, key=lambda m: m.compatibility_score, reverse=True)[:5]
    return {
        "role": role,
        "name": user.full_name,
        "events_count": len(events),
        "events_preview": [f"{e.title} ({e.domain}, {e.audience_size} ppl, {e.budget_range})" for e in events[:6]],
        "matches_count": len(matches),
        "top_matches": [
            f"{m.sponsor.company_name if m.sponsor else 'Sponsor'} ↔ {m.event.title if m.event else 'Event'} ({m.compatibility_score:.0f}/100)"
            for m in top_matches
        ],
        "proposals_pending": sum(1 for p in proposals if p.status in (ProposalStatus.draft, ProposalStatus.pending_approval)),
        "proposals_sent": sum(1 for p in proposals if p.status == ProposalStatus.sent),
        "deals_closed": sum(1 for d in deals if d.status.value == "closed"),
        "deals_value": sum(float(d.agreed_amount or 0) for d in deals),
    }


def _fallback_copilot_reply(question: str, ctx: dict) -> str:
    q = question.lower()
    if any(k in q for k in ("top", "best", "match", "sponsor", "recommend")):
        if ctx["top_matches"]:
            lines = "\n".join(f"- {m}" for m in ctx["top_matches"])
            return f"Here are your highest-scoring sponsor matches right now:\n{lines}\n\nTip: Open the event page to run the Live SSE Pipeline or generate tailored proposals."
        return "You don't have sponsor matches yet. Open one of your events and click **Run Full AI Pipeline** to discover and rank sponsors."
    if any(k in q for k in ("proposal", "email", "pitch", "draft", "approve")):
        return (
            f"Proposal status snapshot for **{ctx['name']}**:\n"
            f"- Pending your approval: **{ctx['proposals_pending']}**\n"
            f"- Sent & awaiting reply: **{ctx['proposals_sent']}**\n\n"
            "Visit **Proposals** to review drafts, approve & send, or click **Export PDF** for a polished sponsor deck."
        )
    if any(k in q for k in ("roi", "tier", "price", "pricing", "budget", "deal", "revenue")):
        return (
            f"Deal snapshot:\n"
            f"- Closed deals: **{ctx['deals_closed']}**\n"
            f"- Total deal value: **${ctx['deals_value']:,.0f}**\n\n"
            "Open **ROI & Tier Builder** (`/tools`) to model CPM, expected leads, and custom Title/Platinum/Gold/Silver sponsorship packages with instant PDF export."
        )
    if any(k in q for k in ("event", "live", "list", "summary", "overview")):
        preview = "\n".join(f"- {e}" for e in ctx["events_preview"][:5]) or "- No events yet."
        return (
            f"Here's your live workspace summary ({ctx['role']}):\n"
            f"- Events: **{ctx['events_count']}**\n"
            f"- Matches: **{ctx['matches_count']}**\n"
            f"- Pending proposals: **{ctx['proposals_pending']}**\n"
            f"- Deals value: **${ctx['deals_value']:,.0f}**\n\n"
            f"Recent events:\n{preview}"
        )
    return (
        f"I'm your SponsorAI Copilot! Currently tracking **{ctx['events_count']} events**, "
        f"**{ctx['matches_count']} matches**, **{ctx['proposals_pending']} pending proposals**, "
        f"and **${ctx['deals_value']:,.0f}** in deals.\n\n"
        "Ask me about:\n"
        "- *\"Show my top sponsor matches\"*\n"
        "- *\"Summarize my pending proposals\"*\n"
        "- *\"What is my deal value and ROI strategy?\"*\n"
        "- *\"Give me an overview of my events\"*"
    )


@router.post("/copilot")
def ask_copilot(
    payload: CopilotRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Context-aware AI Copilot for Organizers, Sponsors, and Admins."""
    question = payload.message.strip()
    if not question:
        raise HTTPException(status_code=400, detail="Message cannot be empty")

    ctx = _build_role_context(current_user, db)
    source = "ai"
    reply = ""

    try:
        from config import get_settings
        key = get_settings().groq_api_key
        if not key or key == "not-set":
            raise RuntimeError("GROQ_API_KEY not configured")
        from llm.gateway import chat_completion, ANALYTICS_MODEL
        system_prompt = (
            "You are SponsorAI Copilot, a sharp, concise sponsorship strategy assistant inside the SponsorAI web app. "
            "Use the user's real live database metrics below to answer clearly with short bullet points when helpful.\n"
            f"Context JSON: {json.dumps(ctx)}\n"
            f"Current page: {payload.page_context or 'dashboard'}"
        )
        res = chat_completion(
            model=ANALYTICS_MODEL,
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": question},
            ],
            temperature=0.4,
            metadata={"trace_name": "copilot_chat", "user_id": current_user.id},
        )
        reply = res.choices[0].message.content or ""
    except Exception:
        source = "live_data"
        reply = _fallback_copilot_reply(question, ctx)

    return {"reply": reply, "source": source}
