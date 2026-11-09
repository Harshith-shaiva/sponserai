"""
Discovery Agent — given an event's domain, audience, and budget,
discovers 5-8 relevant sponsor candidates using Groq LLM + web search.

Model: groq/llama3-70b-8192
"""
import json
from sqlalchemy.orm import Session

from llm.gateway import chat_completion, DISCOVERY_MODEL
from memory.chroma import upsert_sponsor
from models.models import Event, SponsorProfile
from governance.audit import write_audit_log
from tools.web_search import search_sponsors


DISCOVERY_SYSTEM_PROMPT = """You are an expert sponsorship consultant with deep knowledge of corporate sponsorship programs.
Given an event's details and some web search context, identify 5-8 companies that would be ideal sponsors.

For each company, return a JSON array of sponsor objects with these fields:
- company_name: string
- industry: string
- target_audience: string (who they want to reach)
- sponsorship_budget: string (e.g. "$5,000 - $50,000")
- preferred_domains: array of strings (e.g. ["technology", "education"])
- website: string (real company website URL)
- description: string (2-3 sentences why they'd sponsor this event)

Respond ONLY with a valid JSON array. No markdown, no explanation."""


class DiscoveryAgent:
    def run(
        self,
        event: Event,
        db: Session,
        user_id: str | None = None,
        session_id: str | None = None,
    ) -> list[SponsorProfile]:
        """
        Run discovery for the given event.
        Returns list of upserted SponsorProfile objects.
        """
        # 1. Web search context
        search_results = search_sponsors(f"{event.domain} {event.title}", num_results=5)
        search_context = "\n".join(
            f"- {r['title']}: {r['snippet']}" for r in search_results
        )

        # 2. LLM call
        messages = [
            {"role": "system", "content": DISCOVERY_SYSTEM_PROMPT},
            {
                "role": "user",
                "content": (
                    f"Event: {event.title}\n"
                    f"Domain: {event.domain}\n"
                    f"Description: {event.description}\n"
                    f"Audience Size: {event.audience_size:,} attendees\n"
                    f"Budget Range Sought: {event.budget_range}\n"
                    f"Location: {event.location}\n"
                    f"Date: {event.date}\n\n"
                    f"Web search context:\n{search_context}\n\n"
                    f"Identify 5-8 ideal sponsor companies for this event."
                ),
            },
        ]

        metadata = {
            "trace_name": "discovery_agent",
            "session_id": session_id or event.id,
            "event_id": event.id,
        }

        response = chat_completion(
            model=DISCOVERY_MODEL,
            messages=messages,
            temperature=0.7,
            response_format={"type": "json_object"},
            metadata=metadata,
        )

        raw = response.choices[0].message.content
        token_usage = {
            "prompt_tokens": response.usage.prompt_tokens if response.usage else 0,
            "completion_tokens": response.usage.completion_tokens if response.usage else 0,
            "model": DISCOVERY_MODEL,
        }

        # 3. Parse and upsert sponsors
        try:
            data = json.loads(raw)
            # handle both {"sponsors": [...]} and [...]
            if isinstance(data, dict):
                candidates = data.get("sponsors", data.get("companies", list(data.values())[0]))
            else:
                candidates = data
        except (json.JSONDecodeError, Exception):
            candidates = []

        profiles: list[SponsorProfile] = []
        for c in candidates:
            if not isinstance(c, dict) or not c.get("company_name"):
                continue

            # Upsert into PostgreSQL
            existing = (
                db.query(SponsorProfile)
                .filter(SponsorProfile.company_name == c["company_name"])
                .first()
            )
            if existing:
                profile = existing
            else:
                profile = SponsorProfile(
                    company_name=c.get("company_name", ""),
                    industry=c.get("industry", ""),
                    target_audience=c.get("target_audience", ""),
                    sponsorship_budget=c.get("sponsorship_budget", ""),
                    preferred_domains=c.get("preferred_domains", []),
                    website=c.get("website", ""),
                    description=c.get("description", ""),
                    is_registered=False,
                )
                db.add(profile)
                db.commit()
                db.refresh(profile)

            # Upsert into ChromaDB
            profile_text = (
                f"{profile.company_name} | {profile.industry} | "
                f"{profile.target_audience} | {profile.description} | "
                f"domains: {', '.join(profile.preferred_domains or [])}"
            )
            upsert_sponsor(
                sponsor_id=profile.id,
                text=profile_text,
                metadata={
                    "company_name": profile.company_name,
                    "industry": profile.industry,
                    "sponsorship_budget": profile.sponsorship_budget,
                },
            )

            profiles.append(profile)

        # 4. Audit log
        write_audit_log(
            db=db,
            action="discovery_run",
            entity_type="event",
            entity_id=event.id,
            user_id=user_id,
            metadata={
                "agent": "DiscoveryAgent",
                "model": DISCOVERY_MODEL,
                "sponsors_found": len(profiles),
                **token_usage,
            },
        )

        return profiles
