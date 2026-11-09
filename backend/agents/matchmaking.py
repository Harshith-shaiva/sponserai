"""
Matchmaking Agent — scores sponsor-event compatibility (0-100) using
ChromaDB semantic similarity + Groq LLM reasoning.

Model: groq/mixtral-8x7b-32768
"""
import json
from sqlalchemy.orm import Session

from llm.gateway import chat_completion, MATCHMAKING_MODEL
from memory.chroma import query_similar_sponsors
from models.models import Event, SponsorProfile, Match, MatchStatus
from governance.audit import write_audit_log


MATCHMAKING_SYSTEM_PROMPT = """You are a sponsorship matchmaking expert. Given an event's details and a list of potential sponsors,
score each sponsor's compatibility with the event on a scale of 0-100.

Consider these factors:
- Domain/industry alignment (does the sponsor's industry match the event domain?)
- Target audience overlap (does the sponsor want to reach this event's audience?)
- Budget fit (does the sponsor's typical budget match the event's needs?)
- Strategic value (would sponsoring this event help the company's marketing goals?)

Return a JSON array of scoring objects:
[{"sponsor_id": "...", "score": 85, "rationale": "2-3 sentence explanation"}, ...]

Order by score descending. Respond ONLY with a valid JSON array."""


class MatchmakingAgent:
    def run(
        self,
        event: Event,
        db: Session,
        user_id: str | None = None,
        session_id: str | None = None,
    ) -> list[Match]:
        """
        Run matchmaking for the given event.
        Returns list of created/updated Match objects.
        """
        # 1. ChromaDB similarity search — get top-20 nearest sponsors
        event_text = (
            f"{event.title} | {event.domain} | {event.description} | "
            f"audience: {event.audience_size} | location: {event.location}"
        )
        similar = query_similar_sponsors(event_text, n_results=20)

        if not similar:
            # Fall back to all sponsors in DB
            all_sponsors = db.query(SponsorProfile).limit(20).all()
            similar = [
                {
                    "id": s.id,
                    "similarity": 0.5,
                    "metadata": {"company_name": s.company_name, "industry": s.industry},
                }
                for s in all_sponsors
            ]

        # 2. Fetch full sponsor objects for top candidates
        sponsor_ids = [s["id"] for s in similar[:20]]
        sponsors = db.query(SponsorProfile).filter(SponsorProfile.id.in_(sponsor_ids)).all()
        sponsor_map = {s.id: s for s in sponsors}

        if not sponsors:
            return []

        # 3. LLM scoring prompt
        sponsors_text = "\n".join(
            f"[{s.id}] {s.company_name} ({s.industry}) — "
            f"targets: {s.target_audience} | budget: {s.sponsorship_budget} | "
            f"domains: {', '.join(s.preferred_domains or [])} | {s.description[:200]}"
            for s in sponsors
        )

        messages = [
            {"role": "system", "content": MATCHMAKING_SYSTEM_PROMPT},
            {
                "role": "user",
                "content": (
                    f"EVENT:\n"
                    f"Title: {event.title}\n"
                    f"Domain: {event.domain}\n"
                    f"Description: {event.description}\n"
                    f"Audience: {event.audience_size:,} attendees\n"
                    f"Budget needed: {event.budget_range}\n"
                    f"Location: {event.location}\n\n"
                    f"SPONSOR CANDIDATES:\n{sponsors_text}\n\n"
                    f"Score each sponsor's compatibility with this event."
                ),
            },
        ]

        metadata = {
            "trace_name": "matchmaking_agent",
            "session_id": session_id or event.id,
            "event_id": event.id,
        }

        response = chat_completion(
            model=MATCHMAKING_MODEL,
            messages=messages,
            temperature=0.3,
            response_format={"type": "json_object"},
            metadata=metadata,
        )

        raw = response.choices[0].message.content
        token_usage = {
            "prompt_tokens": response.usage.prompt_tokens if response.usage else 0,
            "completion_tokens": response.usage.completion_tokens if response.usage else 0,
            "model": MATCHMAKING_MODEL,
        }

        # 4. Parse scores
        try:
            data = json.loads(raw)
            if isinstance(data, dict):
                scores = data.get("matches", data.get("sponsors", data.get("scores", list(data.values())[0])))
            else:
                scores = data
        except (json.JSONDecodeError, Exception):
            # Fallback: use similarity scores
            scores = [
                {"sponsor_id": s["id"], "score": round(s.get("similarity", 0.5) * 100), "rationale": "Based on semantic similarity."}
                for s in similar
            ]

        # 5. Save / update Match rows
        matches: list[Match] = []
        for entry in scores:
            if not isinstance(entry, dict):
                continue
            sponsor_id = entry.get("sponsor_id", "")
            if sponsor_id not in sponsor_map:
                continue

            score = float(entry.get("score", 0))
            rationale = str(entry.get("rationale", ""))

            existing_match = (
                db.query(Match)
                .filter(Match.event_id == event.id, Match.sponsor_id == sponsor_id)
                .first()
            )
            if existing_match:
                existing_match.compatibility_score = score
                existing_match.rationale = rationale
                db.commit()
                db.refresh(existing_match)
                matches.append(existing_match)
            else:
                match = Match(
                    event_id=event.id,
                    sponsor_id=sponsor_id,
                    compatibility_score=score,
                    rationale=rationale,
                    status=MatchStatus.pending,
                )
                db.add(match)
                db.commit()
                db.refresh(match)
                matches.append(match)

        # 6. Audit log
        write_audit_log(
            db=db,
            action="matchmaking_run",
            entity_type="event",
            entity_id=event.id,
            user_id=user_id,
            metadata={
                "agent": "MatchmakingAgent",
                "model": MATCHMAKING_MODEL,
                "matches_created": len(matches),
                **token_usage,
            },
        )

        return matches
