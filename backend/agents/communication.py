"""
Communication Agent — generates personalized sponsorship proposal emails
for approved matches. Enforces human-in-the-loop: proposals require
organizer approval before being sent.

Model: groq/llama3-70b-8192
"""
import json
from datetime import datetime
from sqlalchemy.orm import Session

from llm.gateway import chat_completion, COMMUNICATION_MODEL
from governance.guardrails import check_content
from governance.audit import write_audit_log
from tools.email_sender import send_email
from models.models import Match, Proposal, ProposalStatus, Event, SponsorProfile


PROPOSAL_SYSTEM_PROMPT = """You are an expert sponsorship proposal writer. Write a professional, personalized sponsorship proposal email.

The email should:
1. Open with a specific, personalized hook referencing the sponsor's industry/mission
2. Clearly describe the event and its audience
3. Explain the specific value to the sponsor (reach, brand alignment, ROI)
4. Include concrete sponsorship benefits (logo placement, booth, speaking slot, etc.)
5. Close with a clear call to action

Write in a professional but warm tone. Do NOT use generic phrases like "I hope this email finds you well."

Return a JSON object: {"subject": "email subject line", "body": "full email body"}
The body should be plain text, well-formatted with line breaks."""


FOLLOWUP_SYSTEM_PROMPT = """You are an expert sponsorship relationship manager. Write a concise, professional follow-up email
for a sponsorship proposal that hasn't received a response.

The follow-up should:
1. Briefly reference the original proposal
2. Provide one new piece of value or urgency (event date approaching, limited spots, etc.)
3. Make it easy to respond with a simple question
4. Be shorter than the original email (max 150 words)

Return a JSON object: {"subject": "follow-up subject", "body": "follow-up email body"}"""


class CommunicationAgent:
    def generate_proposal(
        self,
        match: Match,
        db: Session,
        user_id: str | None = None,
        session_id: str | None = None,
    ) -> Proposal:
        """
        Generate a sponsorship proposal draft for the given match.
        Saves as Proposal with status=pending_approval after passing guardrails.
        """
        event: Event = match.event
        sponsor: SponsorProfile = match.sponsor

        messages = [
            {"role": "system", "content": PROPOSAL_SYSTEM_PROMPT},
            {
                "role": "user",
                "content": (
                    f"EVENT DETAILS:\n"
                    f"Title: {event.title}\n"
                    f"Domain: {event.domain}\n"
                    f"Description: {event.description}\n"
                    f"Date: {event.date} | Location: {event.location}\n"
                    f"Expected Audience: {event.audience_size:,} attendees\n"
                    f"Sponsorship Budget Sought: {event.budget_range}\n\n"
                    f"SPONSOR DETAILS:\n"
                    f"Company: {sponsor.company_name}\n"
                    f"Industry: {sponsor.industry}\n"
                    f"Target Audience: {sponsor.target_audience}\n"
                    f"Typical Sponsorship Budget: {sponsor.sponsorship_budget}\n"
                    f"Preferred Domains: {', '.join(sponsor.preferred_domains or [])}\n"
                    f"Website: {sponsor.website}\n\n"
                    f"MATCH RATIONALE:\n{match.rationale}\n\n"
                    f"Write a compelling sponsorship proposal email."
                ),
            },
        ]

        metadata = {
            "trace_name": "communication_agent_generate",
            "session_id": session_id or event.id,
            "match_id": match.id,
        }

        response = chat_completion(
            model=COMMUNICATION_MODEL,
            messages=messages,
            temperature=0.7,
            response_format={"type": "json_object"},
            metadata=metadata,
        )

        raw = response.choices[0].message.content
        token_usage = {
            "prompt_tokens": response.usage.prompt_tokens if response.usage else 0,
            "completion_tokens": response.usage.completion_tokens if response.usage else 0,
            "model": COMMUNICATION_MODEL,
        }

        try:
            parsed = json.loads(raw)
            subject = parsed.get("subject", f"Sponsorship Opportunity: {event.title}")
            body = parsed.get("body", raw)
        except (json.JSONDecodeError, Exception):
            subject = f"Sponsorship Opportunity: {event.title}"
            body = raw

        # Guardrail check
        guardrail = check_content(body)
        if not guardrail.passed:
            write_audit_log(
                db=db,
                action="guardrail_rejected",
                entity_type="match",
                entity_id=match.id,
                user_id=user_id,
                metadata={"reason": guardrail.reason, "agent": "CommunicationAgent"},
            )
            # Still save as draft so organizer can see it, but mark guardrail failed
            proposal = Proposal(
                match_id=match.id,
                subject=subject,
                content=body,
                status=ProposalStatus.draft,
                guardrail_passed=False,
            )
            db.add(proposal)
            db.commit()
            db.refresh(proposal)
            return proposal

        proposal = Proposal(
            match_id=match.id,
            subject=subject,
            content=body,
            status=ProposalStatus.pending_approval,
            guardrail_passed=True,
        )
        db.add(proposal)
        db.commit()
        db.refresh(proposal)

        write_audit_log(
            db=db,
            action="proposal_generated",
            entity_type="proposal",
            entity_id=proposal.id,
            user_id=user_id,
            metadata={
                "agent": "CommunicationAgent",
                "match_id": match.id,
                "guardrail_passed": True,
                **token_usage,
            },
        )

        return proposal

    def approve_and_send(
        self,
        proposal: Proposal,
        db: Session,
        user_id: str | None = None,
    ) -> Proposal:
        """
        Organizer approves proposal → status becomes 'sent', email dispatched.
        This is the human-in-the-loop gate.
        """
        sponsor_email = ""
        if proposal.match and proposal.match.sponsor and proposal.match.sponsor.user:
            sponsor_email = proposal.match.sponsor.user.email
        elif proposal.match and proposal.match.sponsor:
            # AI-discovered sponsor — use placeholder
            sponsor_email = f"contact@{proposal.match.sponsor.company_name.lower().replace(' ', '')}.com"

        send_result = send_email(
            to_email=sponsor_email,
            subject=proposal.subject,
            body=proposal.content,
        )

        proposal.status = ProposalStatus.sent
        proposal.sent_at = datetime.utcnow()
        db.commit()
        db.refresh(proposal)

        write_audit_log(
            db=db,
            action="proposal_approved_sent",
            entity_type="proposal",
            entity_id=proposal.id,
            user_id=user_id,
            metadata={
                "send_method": send_result.get("method"),
                "send_success": send_result.get("success"),
                "to_email": sponsor_email,
            },
        )

        return proposal

    def generate_followup(
        self,
        proposal: Proposal,
        db: Session,
        user_id: str | None = None,
        session_id: str | None = None,
    ) -> Proposal:
        """
        Generate a follow-up message for a sent proposal that has no response.
        """
        event: Event = proposal.match.event
        sponsor: SponsorProfile = proposal.match.sponsor

        messages = [
            {"role": "system", "content": FOLLOWUP_SYSTEM_PROMPT},
            {
                "role": "user",
                "content": (
                    f"ORIGINAL PROPOSAL SUBJECT: {proposal.subject}\n\n"
                    f"EVENT: {event.title} on {event.date} in {event.location}\n"
                    f"SPONSOR: {sponsor.company_name}\n\n"
                    f"Write a brief follow-up email."
                ),
            },
        ]

        metadata = {
            "trace_name": "communication_agent_followup",
            "session_id": session_id or event.id,
            "proposal_id": proposal.id,
        }

        response = chat_completion(
            model=COMMUNICATION_MODEL,
            messages=messages,
            temperature=0.6,
            response_format={"type": "json_object"},
            metadata=metadata,
        )

        raw = response.choices[0].message.content
        try:
            parsed = json.loads(raw)
            subject = parsed.get("subject", f"Following up: {proposal.subject}")
            body = parsed.get("body", raw)
        except (json.JSONDecodeError, Exception):
            subject = f"Following up: {proposal.subject}"
            body = raw

        followup = Proposal(
            match_id=proposal.match_id,
            subject=subject,
            content=body,
            status=ProposalStatus.pending_approval,
            guardrail_passed=True,
        )
        db.add(followup)
        db.commit()
        db.refresh(followup)

        write_audit_log(
            db=db,
            action="followup_generated",
            entity_type="proposal",
            entity_id=followup.id,
            user_id=user_id,
            metadata={"original_proposal_id": proposal.id, "agent": "CommunicationAgent"},
        )

        return followup
