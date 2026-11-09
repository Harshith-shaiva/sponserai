import uuid
from datetime import datetime
from sqlalchemy import (
    Column, String, Integer, Float, Text, DateTime,
    ForeignKey, Enum, JSON, Boolean
)
from sqlalchemy.orm import relationship
from database import Base
import enum


def gen_uuid():
    return str(uuid.uuid4())


class UserRole(str, enum.Enum):
    admin = "admin"
    organizer = "organizer"
    sponsor = "sponsor"


class EventStatus(str, enum.Enum):
    draft = "draft"
    active = "active"
    matched = "matched"
    closed = "closed"


class MatchStatus(str, enum.Enum):
    pending = "pending"
    approved = "approved"
    rejected = "rejected"


class ProposalStatus(str, enum.Enum):
    draft = "draft"
    pending_approval = "pending_approval"
    sent = "sent"
    responded = "responded"
    rejected = "rejected"


class DealStatus(str, enum.Enum):
    negotiating = "negotiating"
    closed = "closed"
    cancelled = "cancelled"


class User(Base):
    __tablename__ = "users"

    id = Column(String, primary_key=True, default=gen_uuid)
    email = Column(String, unique=True, nullable=False, index=True)
    hashed_password = Column(String, nullable=False)
    full_name = Column(String, nullable=False)
    role = Column(Enum(UserRole), nullable=False)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    events = relationship("Event", back_populates="organizer")
    sponsor_profile = relationship("SponsorProfile", back_populates="user", uselist=False)
    audit_logs = relationship("AuditLog", back_populates="user")


class Event(Base):
    __tablename__ = "events"

    id = Column(String, primary_key=True, default=gen_uuid)
    organizer_id = Column(String, ForeignKey("users.id"), nullable=False)
    title = Column(String, nullable=False)
    description = Column(Text, nullable=False)
    domain = Column(String, nullable=False)
    audience_size = Column(Integer, nullable=False)
    budget_range = Column(String, nullable=False)
    date = Column(String, nullable=False)
    location = Column(String, nullable=False)
    status = Column(Enum(EventStatus), default=EventStatus.draft)
    created_at = Column(DateTime, default=datetime.utcnow)

    organizer = relationship("User", back_populates="events")
    matches = relationship("Match", back_populates="event")


class SponsorProfile(Base):
    __tablename__ = "sponsor_profiles"

    id = Column(String, primary_key=True, default=gen_uuid)
    user_id = Column(String, ForeignKey("users.id"), nullable=True)  # Null for AI-discovered sponsors
    company_name = Column(String, nullable=False)
    industry = Column(String, nullable=False)
    target_audience = Column(String, default="")
    sponsorship_budget = Column(String, default="")
    preferred_domains = Column(JSON, default=list)
    website = Column(String, default="")
    description = Column(Text, default="")
    is_registered = Column(Boolean, default=False)  # False = AI-discovered, True = registered user
    created_at = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="sponsor_profile")
    matches = relationship("Match", back_populates="sponsor")


class Match(Base):
    __tablename__ = "matches"

    id = Column(String, primary_key=True, default=gen_uuid)
    event_id = Column(String, ForeignKey("events.id"), nullable=False)
    sponsor_id = Column(String, ForeignKey("sponsor_profiles.id"), nullable=False)
    compatibility_score = Column(Float, default=0.0)
    rationale = Column(Text, default="")
    status = Column(Enum(MatchStatus), default=MatchStatus.pending)
    created_at = Column(DateTime, default=datetime.utcnow)

    event = relationship("Event", back_populates="matches")
    sponsor = relationship("SponsorProfile", back_populates="matches")
    proposals = relationship("Proposal", back_populates="match")
    deal = relationship("Deal", back_populates="match", uselist=False)


class Proposal(Base):
    __tablename__ = "proposals"

    id = Column(String, primary_key=True, default=gen_uuid)
    match_id = Column(String, ForeignKey("matches.id"), nullable=False)
    subject = Column(String, default="")
    content = Column(Text, nullable=False)
    status = Column(Enum(ProposalStatus), default=ProposalStatus.draft)
    guardrail_passed = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    sent_at = Column(DateTime, nullable=True)

    match = relationship("Match", back_populates="proposals")


class Deal(Base):
    __tablename__ = "deals"

    id = Column(String, primary_key=True, default=gen_uuid)
    match_id = Column(String, ForeignKey("matches.id"), nullable=False)
    agreed_amount = Column(Float, nullable=True)
    terms = Column(Text, default="")
    status = Column(Enum(DealStatus), default=DealStatus.negotiating)
    created_at = Column(DateTime, default=datetime.utcnow)

    match = relationship("Match", back_populates="deal")


class AuditLog(Base):
    __tablename__ = "audit_logs"

    id = Column(String, primary_key=True, default=gen_uuid)
    user_id = Column(String, ForeignKey("users.id"), nullable=True)
    action = Column(String, nullable=False)
    entity_type = Column(String, nullable=False)
    entity_id = Column(String, nullable=False)
    timestamp = Column(DateTime, default=datetime.utcnow, index=True)
    # "metadata" is reserved by SQLAlchemy's DeclarativeBase — use attribute name extra_data
    extra_data = Column("metadata", JSON, default=dict)

    user = relationship("User", back_populates="audit_logs")
