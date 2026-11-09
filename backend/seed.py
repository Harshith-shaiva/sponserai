"""
Seed script — populates the database with demo data for development and testing.

Run: python seed.py
"""
import sys
import os
sys.path.insert(0, os.path.dirname(__file__))

from database import SessionLocal, engine, Base
from models.models import User, Event, SponsorProfile, UserRole, EventStatus
from passlib.context import CryptContext

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

# Import all models to ensure tables are created
Base.metadata.create_all(bind=engine)


def seed():
    db = SessionLocal()
    try:
        # Skip if already seeded
        if db.query(User).count() > 0:
            print("Database already seeded. Skipping.")
            return

        print("Seeding database...")

        # ── Admin user ──────────────────────────────────────────────────────
        admin = User(
            email="admin@sponsorai.com",
            hashed_password=pwd_context.hash("admin123!"),
            full_name="Admin User",
            role=UserRole.admin,
        )
        db.add(admin)

        # ── Organizer users ─────────────────────────────────────────────────
        organizer1 = User(
            email="organizer@techclub.com",
            hashed_password=pwd_context.hash("password123"),
            full_name="Priya Sharma",
            role=UserRole.organizer,
        )
        organizer2 = User(
            email="coordinator@hackathon.dev",
            hashed_password=pwd_context.hash("password123"),
            full_name="Arjun Patel",
            role=UserRole.organizer,
        )
        db.add_all([organizer1, organizer2])
        db.flush()

        # ── Events ──────────────────────────────────────────────────────────
        event1 = Event(
            organizer_id=organizer1.id,
            title="TechHack 2025 — AI & Automation Hackathon",
            description=(
                "A 48-hour hackathon focused on building AI-powered automation solutions. "
                "Targeting final-year engineering students and early-career developers. "
                "Tracks include AI/ML, Cloud, and DevOps. Participants will build real-world solutions "
                "judged by industry experts from top tech companies."
            ),
            domain="Technology",
            audience_size=500,
            budget_range="$10,000 - $30,000",
            date="2025-03-15",
            location="Bangalore, India",
            status=EventStatus.active,
        )
        event2 = Event(
            organizer_id=organizer2.id,
            title="FinTech Innovation Summit 2025",
            description=(
                "A 2-day skill development program and hackathon for students interested in financial technology. "
                "Sessions on blockchain, digital payments, and regulatory tech. "
                "Target audience: MBA and engineering students with interest in banking and fintech."
            ),
            domain="Finance",
            audience_size=300,
            budget_range="$5,000 - $15,000",
            date="2025-04-20",
            location="Mumbai, India",
            status=EventStatus.active,
        )
        event3 = Event(
            organizer_id=organizer1.id,
            title="GreenTech Hackathon — Sustainability Challenge",
            description=(
                "A hackathon for solutions addressing climate change and sustainability. "
                "Students will build tech-driven environmental solutions. "
                "Focus areas: renewable energy, waste management, carbon tracking."
            ),
            domain="Environment",
            audience_size=250,
            budget_range="$8,000 - $20,000",
            date="2025-05-10",
            location="Chennai, India",
            status=EventStatus.draft,
        )
        db.add_all([event1, event2, event3])

        # ── Sponsor users ────────────────────────────────────────────────────
        sponsor_user1 = User(
            email="sponsor@microsoft.com",
            hashed_password=pwd_context.hash("password123"),
            full_name="Alex Johnson",
            role=UserRole.sponsor,
        )
        sponsor_user2 = User(
            email="sponsor@razorpay.com",
            hashed_password=pwd_context.hash("password123"),
            full_name="Neha Gupta",
            role=UserRole.sponsor,
        )
        db.add_all([sponsor_user1, sponsor_user2])
        db.flush()

        # ── Registered sponsor profiles ──────────────────────────────────────
        sp1 = SponsorProfile(
            user_id=sponsor_user1.id,
            company_name="Microsoft India",
            industry="Technology",
            target_audience="Engineering students, developers, tech professionals",
            sponsorship_budget="$20,000 - $100,000",
            preferred_domains=["Technology", "AI/ML", "Education"],
            website="https://microsoft.com",
            description="Microsoft supports student developers with tools, training, and hackathon sponsorships.",
            is_registered=True,
        )
        sp2 = SponsorProfile(
            user_id=sponsor_user2.id,
            company_name="Razorpay",
            industry="FinTech",
            target_audience="Finance students, entrepreneurship programs",
            sponsorship_budget="$5,000 - $25,000",
            preferred_domains=["Finance", "Technology", "Education"],
            website="https://razorpay.com",
            description="Razorpay sponsors fintech-focused events to engage the next generation of financial innovators.",
            is_registered=True,
        )

        # ── AI-discovered sponsor profiles (not registered users) ─────────────
        sp3 = SponsorProfile(
            company_name="Google India",
            industry="Technology",
            target_audience="Students, developers, researchers",
            sponsorship_budget="$50,000+",
            preferred_domains=["Technology", "AI/ML", "Education"],
            website="https://google.co.in",
            description="Google sponsors hackathons and tech events across India to foster innovation.",
            is_registered=False,
        )
        sp4 = SponsorProfile(
            company_name="Tata Consultancy Services",
            industry="Technology",
            target_audience="Engineering graduates, campus recruitment",
            sponsorship_budget="$10,000 - $50,000",
            preferred_domains=["Technology", "Education"],
            website="https://tcs.com",
            description="TCS sponsors college events as part of its campus engagement and recruitment pipeline.",
            is_registered=False,
        )
        sp5 = SponsorProfile(
            company_name="HDFC Bank",
            industry="Banking & Finance",
            target_audience="Finance students, MBA students",
            sponsorship_budget="$15,000 - $40,000",
            preferred_domains=["Finance", "Education"],
            website="https://hdfcbank.com",
            description="HDFC Bank sponsors fintech and banking-focused events to build brand presence among students.",
            is_registered=False,
        )
        db.add_all([sp1, sp2, sp3, sp4, sp5])

        db.commit()
        print("[OK] Seed complete!")
        print("\nDemo accounts:")
        print("  Admin:     admin@sponsorai.com      / admin123!")
        print("  Organizer: organizer@techclub.com   / password123")
        print("  Organizer: coordinator@hackathon.dev / password123")
        print("  Sponsor:   sponsor@microsoft.com    / password123")
        print("  Sponsor:   sponsor@razorpay.com     / password123")

    except Exception as e:
        db.rollback()
        print(f"[FAIL] Seed failed: {e}")
        raise
    finally:
        db.close()


if __name__ == "__main__":
    seed()
