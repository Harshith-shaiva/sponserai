"""
Dummy data seed — adds rich demo events, sponsors, matches, proposals and deals.
Run: python seed_dummy.py

Safe to run multiple times — skips if dummy data already present.
"""
import sys, os
sys.path.insert(0, os.path.dirname(__file__))

from datetime import datetime, timedelta
from database import SessionLocal, engine, Base
from models.models import (
    User, Event, SponsorProfile, Match, Proposal, Deal,
    UserRole, EventStatus, MatchStatus, ProposalStatus, DealStatus
)

# Pre-computed bcrypt hash of "password123" — avoids re-hashing at seed time
# (compatible with the passlib bcrypt handler used by the app)
PW_HASH = "$2b$12$3WNtOc6ShxqABoVrbywAU.D.FYjwnpb4AMmb/MlAIIAz8VEOeC0bu"

Base.metadata.create_all(bind=engine)

# ─────────────────────────────────────────────────────────────────────────────
# Helpers
# ─────────────────────────────────────────────────────────────────────────────
def _ago(days):
    return datetime.utcnow() - timedelta(days=days)

PROPOSAL_TEMPLATE = """Dear {sponsor},

We are excited to invite {sponsor} to be a {tier} Sponsor for the upcoming {event}.

ABOUT THE EVENT
{event} is a premier {domain} event bringing together {audience} participants from leading
institutions across India. The event will be held on {date} at {location}.

WHY SPONSOR?
• Direct access to {audience}+ engaged participants — your exact target demographic
• Brand visibility across all event materials, digital channels, and venue signage
• Opportunity to showcase your products/services through live demos and workshops
• Talent pipeline: direct interaction with high-potential students and professionals
• Social media reach of 10,000+ across organizer and participant networks

SPONSORSHIP TIER: {tier}
• {tier_benefits}
• Your logo prominently displayed on stage backdrop, banners, and all printed materials
• Dedicated booth space (5m x 5m) for product demo and engagement
• Speaking slot: 10-minute keynote or workshop session
• Access to participant CVs and contact list post-event (GDPR compliant)

INVESTMENT: {budget}

We believe {sponsor} and {event} share aligned values around innovation and education.
This partnership will deliver measurable ROI while making a meaningful impact on the
next generation of technology leaders.

We would love to schedule a 20-minute call to discuss customisation options.

Warm regards,
{organizer}
Event Organiser, {event}
"""

def make_proposal(sponsor, tier, event, domain, audience, date, location, budget, organizer, tier_benefits):
    return PROPOSAL_TEMPLATE.format(
        sponsor=sponsor, tier=tier, event=event, domain=domain, audience=audience,
        date=date, location=location, budget=budget, organizer=organizer,
        tier_benefits=tier_benefits,
    ).strip()


# ─────────────────────────────────────────────────────────────────────────────
# Main seed
# ─────────────────────────────────────────────────────────────────────────────
def seed_dummy():
    db = SessionLocal()
    try:
        # Guard — check by a unique dummy event title
        if db.query(Event).filter(Event.title == "DevFest India 2025 — Google Developer Festival").first():
            print("Dummy data already present. Skipping.")
            return

        print("Seeding dummy data...")

        # ── Fetch existing organizer users (or create new ones) ───────────────
        org1 = db.query(User).filter(User.email == "organizer@techclub.com").first()
        org2 = db.query(User).filter(User.email == "coordinator@hackathon.dev").first()

        if not org1:
            org1 = User(
                email="organizer@techclub.com",
                hashed_password=PW_HASH,
                full_name="Priya Sharma",
                role=UserRole.organizer,
            )
            db.add(org1); db.flush()

        if not org2:
            org2 = User(
                email="coordinator@hackathon.dev",
                hashed_password=PW_HASH,
                full_name="Arjun Patel",
                role=UserRole.organizer,
            )
            db.add(org2); db.flush()

        # ── New organiser users ───────────────────────────────────────────────
        org3_email = "rohit.dev@iit.ac.in"
        org3 = db.query(User).filter(User.email == org3_email).first()
        if not org3:
            org3 = User(
                email=org3_email,
                hashed_password=PW_HASH,
                full_name="Rohit Verma",
                role=UserRole.organizer,
            )
            db.add(org3); db.flush()

        org4_email = "divya.events@nit.edu"
        org4 = db.query(User).filter(User.email == org4_email).first()
        if not org4:
            org4 = User(
                email=org4_email,
                hashed_password=PW_HASH,
                full_name="Divya Krishnan",
                role=UserRole.organizer,
            )
            db.add(org4); db.flush()

        # ── New sponsor users ─────────────────────────────────────────────────
        sp_user_ms = db.query(User).filter(User.email == "sponsor@microsoft.com").first()
        sp_user_rz = db.query(User).filter(User.email == "sponsor@razorpay.com").first()

        sp_user_amz_email = "sponsor@amazon.in"
        sp_user_amz = db.query(User).filter(User.email == sp_user_amz_email).first()
        if not sp_user_amz:
            sp_user_amz = User(
                email=sp_user_amz_email,
                hashed_password=PW_HASH,
                full_name="Samantha Roy",
                role=UserRole.sponsor,
            )
            db.add(sp_user_amz); db.flush()

        sp_user_ibm_email = "sponsor@ibm.com"
        sp_user_ibm = db.query(User).filter(User.email == sp_user_ibm_email).first()
        if not sp_user_ibm:
            sp_user_ibm = User(
                email=sp_user_ibm_email,
                hashed_password=PW_HASH,
                full_name="Karthik Nair",
                role=UserRole.sponsor,
            )
            db.add(sp_user_ibm); db.flush()

        # ── Sponsor profiles ──────────────────────────────────────────────────
        # Registered sponsor profiles (linked to users)
        amz_prof = db.query(SponsorProfile).filter(SponsorProfile.company_name == "Amazon Web Services India").first()
        if not amz_prof:
            amz_prof = SponsorProfile(
                user_id=sp_user_amz.id,
                company_name="Amazon Web Services India",
                industry="Cloud Computing",
                target_audience="Developers, students, startups",
                sponsorship_budget="$30,000 - $120,000",
                preferred_domains=["Technology", "AI/ML", "Cloud", "Education"],
                website="https://aws.amazon.com/in/",
                description="AWS empowers the next generation of cloud builders through hackathons, workshops, and sponsorships.",
                is_registered=True,
                created_at=_ago(60),
            )
            db.add(amz_prof); db.flush()

        ibm_prof = db.query(SponsorProfile).filter(SponsorProfile.company_name == "IBM India").first()
        if not ibm_prof:
            ibm_prof = SponsorProfile(
                user_id=sp_user_ibm.id,
                company_name="IBM India",
                industry="Technology / Consulting",
                target_audience="Engineering students, data scientists, enterprise developers",
                sponsorship_budget="$25,000 - $80,000",
                preferred_domains=["Technology", "AI/ML", "Education", "Finance"],
                website="https://ibm.com/in-en/",
                description="IBM sponsors innovation events to build the talent pipeline for AI, hybrid cloud and quantum computing.",
                is_registered=True,
                created_at=_ago(55),
            )
            db.add(ibm_prof); db.flush()

        # AI-discovered sponsor profiles (not linked to users)
        discovered_sponsors = [
            SponsorProfile(
                company_name="Flipkart",
                industry="E-Commerce",
                target_audience="Students, online shoppers, startups",
                sponsorship_budget="$10,000 - $50,000",
                preferred_domains=["Technology", "Education", "E-Commerce"],
                website="https://flipkart.com",
                description="Flipkart sponsors student hackathons to discover tech talent and build brand affinity.",
                is_registered=False,
                created_at=_ago(45),
            ),
            SponsorProfile(
                company_name="Paytm",
                industry="FinTech",
                target_audience="Finance students, digital payments enthusiasts",
                sponsorship_budget="$8,000 - $30,000",
                preferred_domains=["Finance", "Technology", "Education"],
                website="https://paytm.com",
                description="Paytm engages with student communities to promote digital financial literacy.",
                is_registered=False,
                created_at=_ago(42),
            ),
            SponsorProfile(
                company_name="Zomato",
                industry="Food Tech",
                target_audience="Students, tech enthusiasts, entrepreneurs",
                sponsorship_budget="$5,000 - $20,000",
                preferred_domains=["Technology", "AI/ML", "Education"],
                website="https://zomato.com",
                description="Zomato supports events that drive innovation in product, design and data science.",
                is_registered=False,
                created_at=_ago(38),
            ),
            SponsorProfile(
                company_name="Ola Electric",
                industry="Electric Vehicles / CleanTech",
                target_audience="Engineering students, sustainability advocates",
                sponsorship_budget="$10,000 - $40,000",
                preferred_domains=["Environment", "Technology", "Education"],
                website="https://olaelectric.com",
                description="Ola Electric sponsors green-tech events to accelerate the EV and sustainability movement.",
                is_registered=False,
                created_at=_ago(35),
            ),
            SponsorProfile(
                company_name="BYJU'S",
                industry="EdTech",
                target_audience="Students, educators, parents",
                sponsorship_budget="$5,000 - $25,000",
                preferred_domains=["Education", "Technology"],
                website="https://byjus.com",
                description="BYJU'S sponsors academic events to strengthen its brand among students and educational institutions.",
                is_registered=False,
                created_at=_ago(30),
            ),
            SponsorProfile(
                company_name="Nykaa",
                industry="Retail / Beauty Tech",
                target_audience="Students, women entrepreneurs, marketing enthusiasts",
                sponsorship_budget="$3,000 - $15,000",
                preferred_domains=["Technology", "Education", "E-Commerce"],
                website="https://nykaa.com",
                description="Nykaa sponsors entrepreneurship and women-in-tech events to build community.",
                is_registered=False,
                created_at=_ago(25),
            ),
            SponsorProfile(
                company_name="Swiggy",
                industry="Food Tech / Logistics",
                target_audience="Students, tech developers",
                sponsorship_budget="$5,000 - $20,000",
                preferred_domains=["Technology", "AI/ML"],
                website="https://swiggy.com",
                description="Swiggy partners with engineering colleges to build a talent pipeline for logistics and ML roles.",
                is_registered=False,
                created_at=_ago(20),
            ),
        ]
        new_sponsors = []
        for sp in discovered_sponsors:
            existing = db.query(SponsorProfile).filter(SponsorProfile.company_name == sp.company_name).first()
            if not existing:
                db.add(sp)
                new_sponsors.append(sp)
            else:
                new_sponsors.append(existing)
        db.flush()

        # Remap to actual objects from DB
        def get_sp(name):
            return db.query(SponsorProfile).filter(SponsorProfile.company_name == name).first()

        flipkart   = get_sp("Flipkart")
        paytm      = get_sp("Paytm")
        zomato     = get_sp("Zomato")
        ola        = get_sp("Ola Electric")
        byjus      = get_sp("BYJU'S")
        nykaa      = get_sp("Nykaa")
        swiggy     = get_sp("Swiggy")
        google_sp  = get_sp("Google India") or get_sp("Google")
        ms_sp      = db.query(SponsorProfile).filter(SponsorProfile.company_name == "Microsoft India").first() or get_sp("Microsoft")
        rz_sp      = get_sp("Razorpay")
        hdfc_sp    = get_sp("HDFC Bank")
        tcs_sp     = get_sp("Tata Consultancy Services") or get_sp("TCS")

        # ── New Events ────────────────────────────────────────────────────────
        events_data = [
            dict(
                organizer_id=org1.id,
                title="DevFest India 2025 — Google Developer Festival",
                description=(
                    "DevFest India is a large-scale developer conference featuring talks, workshops and hackathon "
                    "tracks across Android, Web, ML, and Cloud. Over 800 developers, students and tech professionals "
                    "gather for two days of learning and networking. Sponsored by Google Developer Groups."
                ),
                domain="Technology",
                audience_size=800,
                budget_range="$25,000 - $60,000",
                date="2025-07-12",
                location="Hyderabad, India",
                status=EventStatus.active,
                created_at=_ago(50),
            ),
            dict(
                organizer_id=org2.id,
                title="Smart India Hackathon — Regional Round",
                description=(
                    "A 36-hour regional qualifier for Smart India Hackathon 2025. Teams solve problem statements "
                    "issued by government ministries and industry partners. Domains: Agriculture, Healthcare, Smart Cities, "
                    "Education. 600 participants across 100 teams from 25 colleges."
                ),
                domain="Technology",
                audience_size=600,
                budget_range="$15,000 - $40,000",
                date="2025-08-05",
                location="Pune, India",
                status=EventStatus.active,
                created_at=_ago(45),
            ),
            dict(
                organizer_id=org3.id,
                title="ClimateHack 2025 — Carbon & Sustainability Hackathon",
                description=(
                    "An environmental hackathon challenging student teams to build technology solutions for "
                    "carbon tracking, renewable energy optimisation, and sustainable agriculture. "
                    "Co-organised with IIT alumni networks. 400 participants, 60 teams."
                ),
                domain="Environment",
                audience_size=400,
                budget_range="$12,000 - $35,000",
                date="2025-09-20",
                location="Delhi, India",
                status=EventStatus.active,
                created_at=_ago(40),
            ),
            dict(
                organizer_id=org4.id,
                title="FinX Summit 2025 — Next-Gen Finance & Banking Hackathon",
                description=(
                    "FinX is a 2-day fintech hackathon and summit for MBA and engineering students. "
                    "Teams tackle real-world problems in digital payments, lending, insurance and wealth management. "
                    "Industry mentors from HDFC, Razorpay and Zerodha. 350 participants."
                ),
                domain="Finance",
                audience_size=350,
                budget_range="$10,000 - $30,000",
                date="2025-10-18",
                location="Mumbai, India",
                status=EventStatus.active,
                created_at=_ago(35),
            ),
            dict(
                organizer_id=org1.id,
                title="AIxHealth — Medical AI Hackathon 2025",
                description=(
                    "An interdisciplinary hackathon bringing together medical, engineering and design students "
                    "to build AI-powered health solutions. Tracks: diagnostics, telemedicine, mental health, "
                    "drug discovery. 300 participants; jury includes doctors and AI researchers."
                ),
                domain="Healthcare",
                audience_size=300,
                budget_range="$8,000 - $25,000",
                date="2025-11-08",
                location="Bangalore, India",
                status=EventStatus.matched,
                created_at=_ago(28),
            ),
            dict(
                organizer_id=org3.id,
                title="Open Source Sprint — FOSS India 2026",
                description=(
                    "A 3-day open source contribution sprint connecting students with top OSS projects. "
                    "Tracks: Linux kernel, Mozilla, Python, Kubernetes. Mentors from top companies guide "
                    "first-time contributors. 500 participants. Live-streamed globally."
                ),
                domain="Technology",
                audience_size=500,
                budget_range="$10,000 - $28,000",
                date="2026-01-15",
                location="Bangalore, India",
                status=EventStatus.draft,
                created_at=_ago(15),
            ),
            dict(
                organizer_id=org4.id,
                title="WomenInTech Summit 2025 — Hack the Gender Gap",
                description=(
                    "A one-day summit and hackathon celebrating women in technology. "
                    "Talks, workshops and a 6-hour mini-hackathon with prizes. "
                    "Goal: inspire and connect 400+ women students with industry mentors and recruiters."
                ),
                domain="Technology",
                audience_size=420,
                budget_range="$7,000 - $20,000",
                date="2025-10-30",
                location="Chennai, India",
                status=EventStatus.active,
                created_at=_ago(22),
            ),
        ]

        new_events = []
        for ed in events_data:
            ev = Event(**ed)
            db.add(ev)
            new_events.append(ev)
        db.flush()

        # ── Matches ───────────────────────────────────────────────────────────
        # (event, sponsor, score, status, created_days_ago)
        devfest   = new_events[0]
        sih       = new_events[1]
        climate   = new_events[2]
        finx      = new_events[3]
        health    = new_events[4]
        foss      = new_events[5]
        women     = new_events[6]

        matches_data = [
            # DevFest India
            (devfest, google_sp,  97.5, MatchStatus.approved,  48),
            (devfest, amz_prof,   91.0, MatchStatus.approved,  47),
            (devfest, ibm_prof,   85.0, MatchStatus.pending,   46),
            (devfest, ms_sp,      82.0, MatchStatus.pending,   46),
            (devfest, flipkart,   74.0, MatchStatus.pending,   45),
            (devfest, zomato,     68.0, MatchStatus.rejected,  44),

            # Smart India Hackathon
            (sih, tcs_sp,     93.0, MatchStatus.approved,  43),
            (sih, ibm_prof,   88.0, MatchStatus.approved,  42),
            (sih, amz_prof,   84.0, MatchStatus.pending,   41),
            (sih, ms_sp,      79.0, MatchStatus.pending,   40),
            (sih, flipkart,   72.0, MatchStatus.pending,   39),

            # ClimateHack
            (climate, ola,      95.0, MatchStatus.approved,  38),
            (climate, ibm_prof, 80.0, MatchStatus.pending,   37),
            (climate, amz_prof, 76.0, MatchStatus.pending,   36),
            (climate, byjus,    65.0, MatchStatus.pending,   35),

            # FinX Summit
            (finx, rz_sp,    96.0, MatchStatus.approved,  34),
            (finx, hdfc_sp,  92.0, MatchStatus.approved,  33),
            (finx, paytm,    88.0, MatchStatus.approved,  32),
            (finx, ibm_prof, 75.0, MatchStatus.pending,   31),
            (finx, ms_sp,    70.0, MatchStatus.pending,   30),

            # AIxHealth
            (health, ibm_prof, 90.0, MatchStatus.approved,  27),
            (health, amz_prof, 85.0, MatchStatus.approved,  26),
            (health, ms_sp,    80.0, MatchStatus.approved,  25),
            (health, google_sp,72.0, MatchStatus.pending,   24),

            # WomenInTech
            (women, nykaa,    88.0, MatchStatus.approved,  20),
            (women, byjus,    82.0, MatchStatus.approved,  19),
            (women, amz_prof, 78.0, MatchStatus.pending,   18),
            (women, flipkart, 71.0, MatchStatus.pending,   17),

            # FOSS (draft event — only pending matches)
            (foss, amz_prof, 86.0, MatchStatus.pending,  14),
            (foss, google_sp,83.0, MatchStatus.pending,  13),
            (foss, swiggy,   67.0, MatchStatus.pending,  12),
        ]

        created_matches = []
        for ev, sp, score, status, days in matches_data:
            if sp is None:
                continue
            m = Match(
                event_id=ev.id,
                sponsor_id=sp.id,
                compatibility_score=score,
                rationale=(
                    f"{sp.company_name} is a strong fit for {ev.title} with a compatibility score of {score}. "
                    f"Their focus on {sp.industry} aligns well with the event domain ({ev.domain}), "
                    f"target audience of {ev.audience_size} participants, and sponsorship budget range {ev.budget_range}. "
                    f"{sp.description}"
                ),
                status=status,
                created_at=_ago(days),
            )
            db.add(m)
            created_matches.append((m, ev, sp, status))
        db.flush()

        # ── Proposals ─────────────────────────────────────────────────────────
        proposal_configs = [
            # (match index, tier, tier_benefits, proposal_status, sent_days_ago)
            (0,  "Title",   "Exclusive naming rights to the main stage and event branding",           ProposalStatus.sent,            46),
            (1,  "Gold",    "Co-branded booth + 2 speaking slots + social media takeover",             ProposalStatus.sent,            45),
            (6,  "Title",   "Exclusive government-track naming rights, all banners and certificates",  ProposalStatus.sent,            41),
            (7,  "Gold",    "Gold booth, 1 keynote slot, logo on all certificates",                    ProposalStatus.sent,            40),
            (11, "Title",   "Naming rights for Climate Solutions track + exclusive branding",           ProposalStatus.sent,            36),
            (15, "Title",   "Exclusive FinTech track naming + payment gateway demo booth",              ProposalStatus.sent,            32),
            (16, "Gold",    "Banking workshop slot + branded HDFC ATM kiosk at venue",                 ProposalStatus.sent,            31),
            (17, "Silver",  "Co-branded digital payments demo zone + social shoutout",                  ProposalStatus.sent,            30),
            (20, "Gold",    "AI Healthcare workshop sponsor + hackathon prize pool contribution",       ProposalStatus.sent,            25),
            (21, "Gold",    "AWS DeepRacer challenge track + branded cloud lab",                        ProposalStatus.sent,            24),
            (22, "Silver",  "Azure workshop slot + Microsoft Learn resources for participants",         ProposalStatus.pending_approval, 23),
            (24, "Title",   "Naming rights for Women in Tech Award + keynote slot",                     ProposalStatus.sent,            18),
            (25, "Gold",    "BYJU's Learning Zone + discount codes for all participants",               ProposalStatus.sent,            17),
            (26, "Silver",  "AWS She Builds workshop + career fair booth",                              ProposalStatus.pending_approval, 15),
        ]

        organizer_names = {
            devfest.id: "Priya Sharma",
            sih.id:     "Arjun Patel",
            climate.id: "Rohit Verma",
            finx.id:    "Divya Krishnan",
            health.id:  "Priya Sharma",
            foss.id:    "Rohit Verma",
            women.id:   "Divya Krishnan",
        }

        created_proposals = []
        for idx, tier, benefits, p_status, sent_days in proposal_configs:
            if idx >= len(created_matches):
                continue
            match_obj, ev, sp, m_status = created_matches[idx]
            org_name = organizer_names.get(ev.id, "Event Organiser")
            content = make_proposal(
                sponsor=sp.company_name,
                tier=tier,
                event=ev.title,
                domain=ev.domain,
                audience=ev.audience_size,
                date=ev.date,
                location=ev.location,
                budget=ev.budget_range,
                organizer=org_name,
                tier_benefits=benefits,
            )
            sent_at = _ago(sent_days) if p_status == ProposalStatus.sent else None
            p = Proposal(
                match_id=match_obj.id,
                subject=f"Sponsorship Proposal: {tier} Sponsor — {ev.title}",
                content=content,
                status=p_status,
                guardrail_passed=True,
                created_at=_ago(sent_days + 1),
                sent_at=sent_at,
            )
            db.add(p)
            created_proposals.append(p)
        db.flush()

        # ── Deals ─────────────────────────────────────────────────────────────
        # Closed deals for approved + sent matches
        deals_data = [
            # (match index, agreed_amount, status, terms_note, closed_days_ago)
            (0,  55000.0, DealStatus.closed,       "Title sponsorship for DevFest India 2025. Payment due 30 days before event.", 40),
            (1,  38000.0, DealStatus.closed,       "Gold sponsorship package including AWS Jam competition branding.",             38),
            (6,  35000.0, DealStatus.closed,       "Title sponsor for SIH Regional Round. Certificate and trophy branding included.", 35),
            (7,  28000.0, DealStatus.closed,       "Gold sponsor — IBM keynote slot confirmed for Day 1 morning session.",        33),
            (11, 32000.0, DealStatus.closed,       "Title sponsor ClimateHack 2025. Carbon offset badge on all swag.",            30),
            (15, 28000.0, DealStatus.closed,       "Title sponsor FinX Summit. Razorpay payment gateway integrated in event app.", 25),
            (16, 22000.0, DealStatus.closed,       "Gold sponsor — HDFC Bank ATM kiosk and financial literacy workshop confirmed.", 24),
            (17, 15000.0, DealStatus.negotiating,  "Paytm digital payments demo zone. Final invoice pending.",                    20),
            (20, 24000.0, DealStatus.closed,       "IBM AI Healthcare Gold sponsorship. Prize pool contribution: $5,000.",        20),
            (21, 20000.0, DealStatus.closed,       "AWS Gold sponsorship — DeepRacer mini-track confirmed.",                     18),
            (24, 18000.0, DealStatus.closed,       "Nykaa Title sponsorship — Women in Tech award named after Nykaa.",            12),
            (25, 14000.0, DealStatus.negotiating,  "BYJU'S Gold sponsorship. Learning Zone setup under discussion.",              10),
        ]

        for idx, amount, d_status, terms, closed_days in deals_data:
            if idx >= len(created_matches):
                continue
            match_obj, ev, sp, m_status = created_matches[idx]
            d = Deal(
                match_id=match_obj.id,
                agreed_amount=amount,
                terms=terms,
                status=d_status,
                created_at=_ago(closed_days),
            )
            db.add(d)

        db.commit()
        print("[OK] Dummy data seeded successfully!")
        print()
        print("Summary:")
        print(f"  New events added    : {len(new_events)}")
        print(f"  New sponsors added  : {len([s for s in discovered_sponsors])}")
        print(f"  Matches created     : {len(created_matches)}")
        print(f"  Proposals created   : {len(created_proposals)}")
        print(f"  Deals created       : {len(deals_data)}")
        print()
        print("New organizer accounts (password: password123):")
        print("  rohit.dev@iit.ac.in       — Rohit Verma (Organizer)")
        print("  divya.events@nit.edu      — Divya Krishnan (Organizer)")
        print("New sponsor accounts (password: password123):")
        print("  sponsor@amazon.in         — Samantha Roy (AWS sponsor)")
        print("  sponsor@ibm.com           — Karthik Nair (IBM sponsor)")

    except Exception as e:
        db.rollback()
        print(f"[FAIL] {e}")
        import traceback; traceback.print_exc()
        raise
    finally:
        db.close()


if __name__ == "__main__":
    seed_dummy()
