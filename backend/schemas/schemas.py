from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel, EmailStr


# ─── Auth ────────────────────────────────────────────────────────────────────

class RegisterRequest(BaseModel):
    email: EmailStr
    password: str
    full_name: str
    role: str  # "organizer" | "sponsor"


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class UserResponse(BaseModel):
    id: str
    email: str
    full_name: str
    role: str
    created_at: datetime

    class Config:
        from_attributes = True


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse


# ─── Events ──────────────────────────────────────────────────────────────────

class EventCreate(BaseModel):
    title: str
    description: str
    domain: str
    audience_size: int
    budget_range: str
    date: str
    location: str


class EventResponse(BaseModel):
    id: str
    organizer_id: str
    title: str
    description: str
    domain: str
    audience_size: int
    budget_range: str
    date: str
    location: str
    status: str
    match_count: int = 0
    created_at: datetime

    class Config:
        from_attributes = True


# ─── Sponsors ────────────────────────────────────────────────────────────────

class SponsorProfileCreate(BaseModel):
    company_name: str
    industry: str
    target_audience: str = ""
    sponsorship_budget: str = ""
    preferred_domains: List[str] = []
    website: str = ""
    description: str = ""


class SponsorProfileResponse(BaseModel):
    id: str
    company_name: str
    industry: str
    target_audience: str
    sponsorship_budget: str
    preferred_domains: List[str]
    website: str
    description: str
    is_registered: bool
    created_at: datetime

    class Config:
        from_attributes = True


# ─── Matches ─────────────────────────────────────────────────────────────────

class MatchResponse(BaseModel):
    id: str
    event_id: str
    sponsor_id: str
    company_name: str
    industry: str
    website: str
    compatibility_score: float
    rationale: str
    status: str

    class Config:
        from_attributes = True


# ─── Proposals ───────────────────────────────────────────────────────────────

class ProposalResponse(BaseModel):
    id: str
    match_id: str
    company_name: str
    event_title: str
    organizer_name: Optional[str] = None
    event_domain: Optional[str] = None
    event_date: Optional[str] = None
    subject: str
    content: str
    status: str
    created_at: datetime

    class Config:
        from_attributes = True


# ─── Agents ──────────────────────────────────────────────────────────────────

class DiscoveryRequest(BaseModel):
    event_id: str


class MatchmakingRequest(BaseModel):
    event_id: str


class GenerateProposalRequest(BaseModel):
    match_id: str


class SponsorRespondRequest(BaseModel):
    accepted: bool


# ─── Analytics ───────────────────────────────────────────────────────────────

class OrganizerSummary(BaseModel):
    total_events: int
    active_matches: int
    proposals_sent: int
    deals_closed: int


class SponsorSummary(BaseModel):
    proposals_received: int
    proposals_accepted: int
    active_deals: int


class AdminSummary(BaseModel):
    total_users: int
    total_events: int
    total_matches: int
    total_proposals: int
    deals_closed: int
    match_rate: float


class TokenUsageEntry(BaseModel):
    date: str
    tokens: int
    cost: float


# ─── Audit ───────────────────────────────────────────────────────────────────

class AuditLogResponse(BaseModel):
    id: str
    user_email: str
    action: str
    entity_type: str
    entity_id: str
    timestamp: datetime
    metadata: dict

    class Config:
        from_attributes = True
