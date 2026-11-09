"""
Analytics Agent — computes conversion rates, ROI estimates, and sponsorship
insights. Uses Groq LLM to generate natural-language insights from metrics.

Model: groq/gemma2-9b-it
"""
import json
from sqlalchemy.orm import Session
from sqlalchemy import func

from llm.gateway import chat_completion, ANALYTICS_MODEL
from models.models import (
    User, Event, SponsorProfile, Match, Proposal, Deal,
    MatchStatus, ProposalStatus, DealStatus, UserRole,
)


INSIGHTS_SYSTEM_PROMPT = """You are a data analyst specializing in sponsorship marketplace metrics.
Given platform metrics, generate 4-5 concise, actionable insights.

Each insight should be 1-2 sentences and highlight a trend, opportunity, or concern.
Example: "Tech events have a 40% higher match rate than arts events, suggesting stronger sponsor interest in developer audiences."

Return a JSON array of insight strings: ["insight 1", "insight 2", ...]
Respond ONLY with a valid JSON array."""


class AnalyticsAgent:

    def get_admin_summary(self, db: Session) -> dict:
        """Platform-wide stats for admin dashboard."""
        total_users = db.query(func.count(User.id)).scalar() or 0
        total_events = db.query(func.count(Event.id)).scalar() or 0
        total_sponsors = db.query(func.count(SponsorProfile.id)).scalar() or 0
        total_matches = db.query(func.count(Match.id)).scalar() or 0
        total_proposals = db.query(func.count(Proposal.id)).scalar() or 0
        proposals_sent = (
            db.query(func.count(Proposal.id))
            .filter(Proposal.status.in_([ProposalStatus.sent, ProposalStatus.responded]))
            .scalar() or 0
        )
        deals_closed = (
            db.query(func.count(Deal.id))
            .filter(Deal.status == DealStatus.closed)
            .scalar() or 0
        )
        match_rate = round((total_matches / total_events * 100) if total_events > 0 else 0, 1)

        return {
            "total_users": total_users,
            "total_events": total_events,
            "total_sponsors": total_sponsors,
            "total_matches": total_matches,
            "total_proposals": total_proposals,
            "proposals_sent": proposals_sent,
            "deals_closed": deals_closed,
            "match_rate": match_rate,
        }

    def get_organizer_summary(self, organizer_id: str, db: Session) -> dict:
        """Per-organizer dashboard stats."""
        total_events = (
            db.query(func.count(Event.id))
            .filter(Event.organizer_id == organizer_id)
            .scalar() or 0
        )
        event_ids = [
            e.id for e in db.query(Event.id).filter(Event.organizer_id == organizer_id).all()
        ]

        active_matches = 0
        proposals_sent = 0
        deals_closed = 0

        if event_ids:
            active_matches = (
                db.query(func.count(Match.id))
                .filter(Match.event_id.in_(event_ids), Match.status != MatchStatus.rejected)
                .scalar() or 0
            )
            match_ids = [
                m.id for m in db.query(Match.id).filter(Match.event_id.in_(event_ids)).all()
            ]
            if match_ids:
                proposals_sent = (
                    db.query(func.count(Proposal.id))
                    .filter(
                        Proposal.match_id.in_(match_ids),
                        Proposal.status.in_([ProposalStatus.sent, ProposalStatus.responded]),
                    )
                    .scalar() or 0
                )
                deals_closed = (
                    db.query(func.count(Deal.id))
                    .filter(Deal.match_id.in_(match_ids), Deal.status == DealStatus.closed)
                    .scalar() or 0
                )

        return {
            "total_events": total_events,
            "active_matches": active_matches,
            "proposals_sent": proposals_sent,
            "deals_closed": deals_closed,
        }

    def get_sponsor_summary(self, user_id: str, db: Session) -> dict:
        """Per-sponsor dashboard stats."""
        profile = (
            db.query(SponsorProfile)
            .filter(SponsorProfile.user_id == user_id)
            .first()
        )
        if not profile:
            return {"proposals_received": 0, "proposals_accepted": 0, "active_deals": 0}

        proposals_received = (
            db.query(func.count(Proposal.id))
            .join(Proposal.match)
            .filter(
                Match.sponsor_id == profile.id,
                Proposal.status.in_([ProposalStatus.sent, ProposalStatus.responded]),
            )
            .scalar() or 0
        )
        proposals_accepted = (
            db.query(func.count(Proposal.id))
            .join(Proposal.match)
            .filter(Match.sponsor_id == profile.id, Proposal.status == ProposalStatus.responded)
            .scalar() or 0
        )
        match_ids = [
            m.id for m in db.query(Match.id).filter(Match.sponsor_id == profile.id).all()
        ]
        active_deals = 0
        if match_ids:
            active_deals = (
                db.query(func.count(Deal.id))
                .filter(Deal.match_id.in_(match_ids), Deal.status == DealStatus.negotiating)
                .scalar() or 0
            )

        return {
            "proposals_received": proposals_received,
            "proposals_accepted": proposals_accepted,
            "active_deals": active_deals,
        }

    def generate_insights(self, metrics: dict, db: Session) -> list[str]:
        """Feed metrics to Groq LLM → returns 4-5 natural language insights."""
        try:
            messages = [
                {"role": "system", "content": INSIGHTS_SYSTEM_PROMPT},
                {
                    "role": "user",
                    "content": f"Platform metrics:\n{json.dumps(metrics, indent=2)}\n\nGenerate insights.",
                },
            ]
            response = chat_completion(
                model=ANALYTICS_MODEL,
                messages=messages,
                temperature=0.5,
                response_format={"type": "json_object"},
                metadata={"trace_name": "analytics_agent"},
            )
            raw = response.choices[0].message.content
            data = json.loads(raw)
            if isinstance(data, list):
                return [str(i) for i in data]
            elif isinstance(data, dict):
                return [str(v) for v in data.values() if isinstance(v, str)]
        except Exception as e:
            print(f"[AnalyticsAgent] Insight generation error: {e}")
        return ["Analytics data is being collected. Check back soon for insights."]
