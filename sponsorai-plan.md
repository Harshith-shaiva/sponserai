# SponsorAI: Agentic AI-Powered Sponsorship Marketplace — Plan

## Top-Level Overview

**Goal:** Build a full-stack, production-quality web application that acts as an AI-powered sponsorship marketplace. College event organizers, hackathon organizers, and skill development program coordinators can post their events, and the platform intelligently discovers, matches, and communicates with potential sponsors using a multi-agent AI system.

**LLM Providers (via LiteLLM Gateway):**
> Originally planned as separate Groq models per agent (llama3-70b, mixtral-8x7b, gemma2-9b, llama-guard-3-8b).
> Those were not all available/JSON-capable on the project key, so **all agents currently use `groq/qwen/qwen3.8-27b`**.
> Constants are in `backend/llm/gateway.py` (`DISCOVERY_MODEL`, `MATCHMAKING_MODEL`, `COMMUNICATION_MODEL`, `ANALYTICS_MODEL`, `GUARDRAIL_MODEL`).
- Agent 1 — Discovery Agent → `DISCOVERY_MODEL`
- Agent 2 — Matchmaking Agent → `MATCHMAKING_MODEL`
- Agent 3 — Communication Agent → `COMMUNICATION_MODEL`
- Agent 4 — Analytics Agent → `ANALYTICS_MODEL`
- Guardrails → `GUARDRAIL_MODEL`
**Frontend:** React + Vite (TypeScript)
**Backend:** FastAPI (Python)
**Vector DB:** ChromaDB (local, embedded)
**Relational DB:** SQLite for local dev, PostgreSQL for deployment (via SQLAlchemy)
**Observability:** Langfuse
**LLM Gateway:** LiteLLM
**Deployment Target:** Vercel (frontend) + Railway/Render (backend)

**Scope:**
- 3 role-based dashboards: Admin, Event Organizer, Sponsor
- 4 AI agents: Discovery, Matchmaking, Communication, Analytics
- MCP tool integrations: Web Search, Email
- Memory via ChromaDB vector store
- Human-in-the-loop approval before emails are sent
- Role-based access control (RBAC)
- Audit trail for all agent actions

**Non-Goals:**
- Native mobile app
- Real payment processing
- Full CRM integration (stubbed)
- Calendar MCP (stubbed)

---

## Architecture Overview

```
┌─────────────────────────────────────────────┐
│              React + Vite Frontend           │
│  Admin Dashboard | Organizer | Sponsor       │
└────────────────────┬────────────────────────┘
                     │ REST API
┌────────────────────▼────────────────────────┐
│              FastAPI Backend                 │
│  Auth (JWT) | RBAC | Agent Orchestrator      │
│  LiteLLM Gateway → Groq                      │
│  Langfuse Observability                      │
└──┬──────────┬──────────┬────────────────────┘
   │          │          │
┌──▼──┐  ┌───▼───┐  ┌───▼──────────┐
│PostgreSQL│ChromaDB│  Agent Workers │
│ Users  │  Vector │  Discovery     │
│ Events │  Store  │  Matchmaking   │
│ Sponsors│        │  Communication │
│ Deals  │        │  Analytics     │
└────────┘└────────┘└──────────────┘
```

---

## Sub-Tasks

---

### Sub-Task 1 — Project Scaffolding & Monorepo Setup

**Status:** `[x] done`

**Intent:**
Establish the project directory structure, tooling configuration, and dependency manifests for both frontend and backend. Everything else builds on this foundation.

**Expected Outcomes:**
- `/frontend` — Vite + React + TypeScript project boots with `npm run dev`
- `/backend` — FastAPI project boots with `uvicorn main:app --reload`
- `/backend/agents/` directory exists with placeholder files for each agent
- `.env.example` files exist for both frontend and backend
- `README.md` at root explains how to run the project

**Todo List:**
1. Create root `README.md` with project overview and setup instructions
2. Scaffold `/frontend` using Vite + React + TypeScript template
3. Install frontend deps: `react-router-dom`, `axios`, `tailwindcss`, `shadcn/ui`, `recharts`, `zustand`
4. Scaffold `/backend` as a Python package with `pyproject.toml` or `requirements.txt`
5. Install backend deps: `fastapi`, `uvicorn`, `sqlalchemy`, `asyncpg`, `psycopg2-binary`, `alembic`, `python-jose`, `passlib`, `litellm`, `langfuse`, `chromadb`, `pydantic`, `python-dotenv`
6. Create `/backend/main.py` with FastAPI app entry point and CORS config
7. Create `/backend/agents/__init__.py` and placeholder files: `discovery.py`, `matchmaking.py`, `communication.py`, `analytics.py`
8. Create `.env.example` for backend: `GROQ_API_KEY`, `DATABASE_URL`, `LANGFUSE_PUBLIC_KEY`, `LANGFUSE_SECRET_KEY`, `LITELLM_BASE_URL`
9. Create `.env.example` for frontend: `VITE_API_BASE_URL`

**Relevant Context:**
- Fresh greenfield repo — no existing code
- LiteLLM wraps Groq so the agent code calls `litellm.completion()` uniformly

---

### Sub-Task 2 — Database Schema & Migrations

**Status:** `[x] done`

**Intent:**
Define the PostgreSQL schema for all core entities: users, events, sponsors, matches, deals, proposals, and audit logs. Alembic manages migrations so the schema is version-controlled.

**Expected Outcomes:**
- All tables created via Alembic migration `alembic upgrade head`
- SQLAlchemy ORM models defined in `/backend/models/`
- Pydantic schemas defined in `/backend/schemas/`

**Todo List:**
1. Initialize Alembic in `/backend/` — `alembic init alembic`
2. Create SQLAlchemy models in `/backend/models/`:
   - `User` — id, email, hashed_password, role (admin/organizer/sponsor), created_at
   - `Event` — id, organizer_id (FK User), title, description, domain, audience_size, budget_range, date, location, status
   - `SponsorProfile` — id, user_id (FK User), company_name, industry, target_audience, sponsorship_budget, preferred_domains, website
   - `Match` — id, event_id, sponsor_id, compatibility_score, status (pending/approved/rejected)
   - `Proposal` — id, match_id, content, status (draft/pending_approval/sent/responded), created_at
   - `Deal` — id, match_id, agreed_amount, terms, status (negotiating/closed/cancelled)
   - `AuditLog` — id, user_id, action, entity_type, entity_id, timestamp, metadata (JSON)
3. Create Pydantic request/response schemas in `/backend/schemas/` mirroring each model
4. Write Alembic migration for initial schema
5. Seed script `/backend/seed.py` — creates 5 sample sponsors, 3 sample events, 1 admin user

**Relevant Context:**
- `role` on User drives RBAC across all API endpoints and dashboards
- `compatibility_score` on Match is computed by the Matchmaking Agent (Sub-Task 5)
- `AuditLog` is written by every agent action and every human approval

---

### Sub-Task 3 — Authentication & RBAC

**Status:** `[x] done`

**Intent:**
Implement JWT-based authentication with role-based access control. Three roles — `admin`, `organizer`, `sponsor` — gate different API endpoints and frontend routes.

**Expected Outcomes:**
- `POST /auth/register` and `POST /auth/login` endpoints work
- JWT tokens carry `user_id` and `role` claims
- FastAPI dependency `require_role(["admin"])` guards protected routes
- Frontend stores JWT in localStorage and attaches it to all API calls
- Protected frontend routes redirect unauthenticated users to `/login`

**Todo List:**
1. Create `/backend/auth/` module with `jwt.py` (token creation/verification) and `dependencies.py` (FastAPI deps)
2. Implement `POST /auth/register` — hash password with bcrypt, create User row, return JWT
3. Implement `POST /auth/login` — verify password, return JWT
4. Implement `GET /auth/me` — return current user profile from token
5. Create `require_role(roles: list[str])` FastAPI dependency that raises 403 if role not in list
6. Create frontend `authStore` (Zustand) — stores token, user object, login/logout actions
7. Create `ProtectedRoute` React component that checks auth and redirects
8. Build `/login` and `/register` pages with role selection (organizer/sponsor)

**Relevant Context:**
- Admin users are created only via seed script or direct DB insert (no public admin registration)
- All agent-triggering endpoints require `organizer` or `admin` role

---

### Sub-Task 4 — Sponsor Discovery Agent

**Status:** `[x] done`

**Intent:**
Build the first AI agent. Given an event's domain, audience, and budget, the Discovery Agent searches for and returns a ranked list of potential sponsors. It uses Groq via LiteLLM for reasoning and a web search MCP tool for live data.

**Expected Outcomes:**
- `POST /agents/discovery` endpoint accepts an `event_id`, triggers the agent, returns discovered sponsor candidates
- Agent logs every run to Langfuse with input/output tokens and latency
- Discovered sponsors are stored in `SponsorProfile` table if not already present
- Agent action is recorded in `AuditLog`

**Todo List:**
1. Create `/backend/agents/discovery.py` with `DiscoveryAgent` class
2. Configure LiteLLM in `/backend/llm/gateway.py` to route `groq/llama3-70b-8192` calls
3. Implement web search MCP tool stub in `/backend/tools/web_search.py` — calls SerpAPI or Tavily API (falls back to mock data if no key)
4. Agent prompt: takes event title, domain, audience size, budget — instructs LLM to generate 5-8 sponsor company profiles with industry, website, estimated budget, and relevance rationale
5. Parse LLM JSON response and upsert into `SponsorProfile` table
6. Wrap agent execution in Langfuse trace — log prompt tokens, completion tokens, latency
7. Write `AuditLog` entry after each discovery run
8. Create `/backend/routers/agents.py` and register `POST /agents/discovery`
9. Frontend: Add "Run Discovery" button on Organizer event detail page — shows loading spinner and then renders discovered sponsors in a card grid

**Relevant Context:**
- Use `litellm.completion(model="groq/llama3-70b-8192", messages=[...], response_format={"type": "json_object"})` for structured output
- Langfuse Python SDK: `trace = langfuse.trace(name="discovery_agent")` then `span = trace.span(...)`
- Discovery runs are expensive — debounce on frontend, cache results for 1 hour in memory

---

### Sub-Task 5 — Matchmaking Agent

**Status:** `[x] done`

**Intent:**
Build the second AI agent. It computes a compatibility score (0–100) between every discovered sponsor and the event, using semantic similarity via ChromaDB embeddings plus LLM reasoning. It returns a ranked recommendation list.

**Expected Outcomes:**
- `POST /agents/matchmaking` accepts `event_id`, returns ranked list of `Match` records with scores
- ChromaDB stores sponsor profile embeddings — cosine similarity is the first-pass filter
- LLM does final scoring with rationale for top-10 candidates
- Matches are saved to `Match` table with `status=pending`
- Organizer dashboard shows ranked sponsor cards with score badges and AI rationale

**Todo List:**
1. Create `/backend/agents/matchmaking.py` with `MatchmakingAgent` class
2. Set up ChromaDB client in `/backend/memory/chroma.py` — collection `sponsor_profiles`
3. On sponsor upsert (from Discovery), embed the sponsor profile text and store in ChromaDB
4. Agent flow:
   a. Embed the event description using Groq embedding (or `sentence-transformers` as fallback)
   b. Query ChromaDB for top-20 nearest sponsors by cosine similarity
   c. Feed top-20 to Groq LLM with scoring prompt — return JSON array of `{sponsor_id, score, rationale}`
5. Save results as `Match` rows in PostgreSQL
6. Register `POST /agents/matchmaking` in agents router
7. Langfuse trace for matchmaking run
8. Frontend: "Run Matchmaking" button on event page — displays ranked sponsor list with score bars and rationale tooltips

**Relevant Context:**
- ChromaDB runs embedded (in-process) — no separate server needed
- Score 0–100: 70+ = strong match, 40–69 = moderate, below 40 = weak
- `Match.status` starts as `pending` until organizer approves or rejects

---

### Sub-Task 6 — Communication & Negotiation Agent

**Status:** `[x] done`

**Intent:**
Build the third AI agent. It generates personalized sponsorship proposal emails for approved matches. Before sending, the human organizer must approve the draft. The agent also tracks responses and generates follow-up messages.

**Expected Outcomes:**
- `POST /agents/communication/generate` generates a proposal draft for a given `match_id` — saves as `Proposal` with `status=pending_approval`
- `POST /agents/communication/approve/{proposal_id}` — organizer approves, status → `sent`, email is dispatched via Email MCP tool
- `POST /agents/communication/followup/{proposal_id}` — generates a follow-up message
- All proposals visible in Organizer dashboard with approval UI
- Sent proposals tracked in Sponsor dashboard

**Todo List:**
1. Create `/backend/agents/communication.py` with `CommunicationAgent` class
2. Implement Email MCP tool stub in `/backend/tools/email_sender.py` — calls SendGrid API (falls back to logging if no key)
3. Proposal generation prompt: takes event details + sponsor profile + match rationale → generates professional sponsorship proposal email (subject + body)
4. Save proposal as `Proposal` row with `status=draft` initially, then `pending_approval` after generation
5. Register endpoints: `POST /agents/communication/generate`, `POST /agents/communication/approve/{id}`, `POST /agents/communication/followup/{id}`
6. Approval endpoint: changes status to `sent`, calls email tool, writes AuditLog entry
7. Guardrail: Add content moderation check in communication agent — flag proposals containing prohibited content (pricing manipulation, false claims) using a secondary LLM call
8. Langfuse trace for each proposal generation
9. Frontend: Proposal approval panel — shows draft email, approve/edit/reject buttons; approved proposals show "Sent" badge

**Relevant Context:**
- Human-in-the-loop is enforced: no email can be sent without `POST /agents/communication/approve`
- `Proposal.content` stores the full email as markdown/HTML
- Follow-up is generated only if proposal status is `sent` and no response recorded after 5+ days

---

### Sub-Task 7 — Analytics Agent & Dashboards

**Status:** `[x] done`

**Intent:**
Build the Analytics Agent that computes conversion rates, ROI estimates, and sponsorship insights. Wire up all three role-based dashboards (Admin, Organizer, Sponsor) with live charts.

**Expected Outcomes:**
- `GET /agents/analytics/summary` returns platform-wide stats (admin only)
- `GET /agents/analytics/organizer/{event_id}` returns per-event funnel metrics
- `GET /agents/analytics/sponsor/{sponsor_id}` returns sponsor-facing insights
- Admin Dashboard: total events, total sponsors, match rate, proposal acceptance rate, token usage/cost chart
- Organizer Dashboard: event pipeline, match scores, proposal statuses, deal progress
- Sponsor Dashboard: inbound proposals, matched events, response history

**Todo List:**
1. Create `/backend/agents/analytics.py` with `AnalyticsAgent` class
2. Analytics queries: match conversion rate, avg compatibility score, proposals sent vs. accepted, deal close rate — computed from PostgreSQL aggregates
3. LLM insight generation: feed metrics to Groq → returns 3–5 natural language insights (e.g., "Tech events have 40% higher match rates")
4. Token usage tracking: read from Langfuse API or local log table — expose as `GET /analytics/token-usage`
5. Register analytics endpoints in `/backend/routers/analytics.py`
6. Frontend Admin Dashboard (`/admin`): summary cards + Recharts bar/line charts for match rates and token costs
7. Frontend Organizer Dashboard (`/organizer`): event list → event detail with pipeline Kanban (Discovery → Matched → Proposal Sent → Deal Closed)
8. Frontend Sponsor Dashboard (`/sponsor`): inbound proposals table, matched events, response action buttons
9. Add Langfuse session grouping so all agents for one event share a trace session

**Relevant Context:**
- Admin dashboard is gated by `require_role(["admin"])`
- Recharts library handles all chart rendering on frontend
- Token cost is estimated: Groq llama3-70b costs ~$0.00059/1K input tokens, ~$0.00079/1K output tokens

---

### Sub-Task 8 — LiteLLM Gateway & Observability Setup

**Status:** `[x] done`

**Intent:**
Configure LiteLLM as the unified LLM gateway so all agents route through one place. Configure Langfuse for full observability — traces, spans, token counts, latency, and error rates visible in the Langfuse cloud dashboard.

**Expected Outcomes:**
- All agent LLM calls go through `litellm.completion()` with Groq as provider
- Langfuse callback is registered globally so every LLM call is auto-traced
- `GET /admin/observability` returns a summary of recent traces (calls Langfuse API)
- Cost per agent run is logged and visible

**Todo List:**
1. Create `/backend/llm/gateway.py` — configure LiteLLM with `GROQ_API_KEY`, set default model to `groq/llama3-70b-8192`
2. Register Langfuse as LiteLLM callback: `litellm.success_callback = ["langfuse"]`
3. Set environment vars: `LANGFUSE_PUBLIC_KEY`, `LANGFUSE_SECRET_KEY`, `LANGFUSE_HOST`
4. Add fallback model config: if Groq fails, fall back to `groq/mixtral-8x7b-32768`
5. Create `/backend/routers/admin.py` with `GET /admin/observability` that calls Langfuse SDK to fetch recent traces
6. Frontend Admin Dashboard: add Observability tab showing last 20 agent traces with status, latency, and token counts

**Relevant Context:**
- LiteLLM docs: `litellm.completion(model="groq/...", messages=[...])` — drop-in OpenAI-compatible
- Langfuse free cloud tier is sufficient for hackathon scale
- All agent classes should accept an optional `session_id` to group traces per user session

---

### Sub-Task 9 — AI Governance, Guardrails & Audit Trail

**Status:** `[x] done`

**Intent:**
Implement the governance layer — RBAC enforcement across all routes, content guardrails on all agent outputs, manual override UI, and a full audit trail viewable by admins.

**Expected Outcomes:**
- Every agent action writes an `AuditLog` row
- Admin can view the full audit trail at `GET /admin/audit-log`
- Content guardrail rejects proposals with flagged content before saving
- Manual override: admin can force-approve or force-reject any `Match` or `Proposal`
- Agent permissions: organizer can only trigger agents for their own events

**Todo List:**
1. Create `/backend/governance/guardrails.py` — `check_content(text: str) -> GuardrailResult` using a lightweight Groq call with a safety system prompt
2. Integrate guardrail check into `CommunicationAgent.generate_proposal()` — reject and log if flagged
3. Create `/backend/governance/audit.py` — `write_audit_log(user_id, action, entity_type, entity_id, metadata)` utility
4. Call `write_audit_log` in every agent endpoint and every approval action
5. Register `GET /admin/audit-log` (admin only) — paginated, filterable by entity_type and date
6. Register `POST /admin/override/match/{id}` and `POST /admin/override/proposal/{id}` for admin force-actions
7. Enforce organizer ownership check: before running any agent, verify `event.organizer_id == current_user.id`
8. Frontend Admin Dashboard: Audit Log tab with filterable table showing all agent actions and approvals

**Relevant Context:**
- `AuditLog.metadata` is a JSON column — store agent name, model used, tokens consumed
- Guardrails add ~1 extra LLM call per proposal — acceptable tradeoff for compliance

---

### Sub-Task 10 — Frontend Polish, Routing & Deployment

**Status:** `[x] done`

**Intent:**
Complete the frontend with full navigation, responsive styling, and deploy both frontend and backend so the app is live and accessible via URL.

**Expected Outcomes:**
- App is live at a public URL (Vercel for frontend, Railway/Render for backend)
- All three dashboards are navigable and functional
- Mobile-responsive layout
- Loading states, error boundaries, and empty states on all pages
- Environment variables properly set in deployment platforms

**Todo List:**
1. Complete React Router setup — routes: `/login`, `/register`, `/organizer/*`, `/sponsor/*`, `/admin/*`
2. Build shared layout components: `Navbar`, `Sidebar`, `DashboardShell`
3. Add Tailwind CSS + shadcn/ui component library — consistent design tokens
4. Add global error boundary and API error toast notifications (using `sonner` or `react-hot-toast`)
5. Add loading skeletons for all agent-triggered data fetches
6. Create landing page `/` — hero section explaining the platform, CTA to register as organizer or sponsor
7. Write `Dockerfile` for backend — `FROM python:3.11-slim`, install deps, run uvicorn
8. Write `vercel.json` for frontend deployment config
9. Deploy backend to Railway — set all env vars, connect PostgreSQL addon
10. Deploy frontend to Vercel — set `VITE_API_BASE_URL` to Railway backend URL
11. Run seed script on deployed DB to populate demo data
12. Final smoke test: register organizer → post event → run Discovery → run Matchmaking → generate proposal → approve → view in Sponsor dashboard

**Relevant Context:**
- Vercel auto-detects Vite projects — no special config needed beyond `vercel.json` base path
- Railway provides a managed PostgreSQL instance — use the `DATABASE_URL` env var it provides
- ChromaDB runs in-process on the backend server — persists to `/data/chroma` volume on Railway

---

## Technology Stack Summary

| Layer | Technology |
|---|---|
| Frontend | React 18 + Vite + TypeScript + Tailwind + Radix UI (futuristic neon/grid theme) |
| State Management | Zustand |
| Charts | Recharts |
| Backend | FastAPI + Python 3.11 |
| ORM | SQLAlchemy 2.0 + Alembic |
| Relational DB | SQLite (local) / PostgreSQL (deployed) |
| Vector DB | ChromaDB (embedded) |
| LLM Gateway | LiteLLM |
| LLM Providers | Groq — currently `qwen/qwen3.8-27b` for all agents (see gateway.py) |
| Observability | Langfuse |
| Auth | JWT (python-jose + passlib) |
| Email Tool | SendGrid (MCP stub) |
| Web Search Tool | Tavily / SerpAPI (MCP stub) |
| Deployment | Vercel + Railway |

---

## Agent Flow Diagram

```
Event Posted by Organizer
        │
        ▼
[Discovery Agent] ──→ Groq LLM + Web Search Tool
        │               └── Returns 5-8 sponsor candidates
        ▼
[Matchmaking Agent] ──→ ChromaDB similarity + Groq LLM scoring
        │               └── Returns ranked Match list with scores
        ▼
Organizer reviews matches, selects sponsors
        │
        ▼
[Communication Agent] ──→ Groq LLM generates proposal draft
        │               └── Guardrail check
        ▼
Human-in-the-Loop: Organizer approves/edits proposal
        │
        ▼
Email sent via Email MCP tool → Sponsor notified
        │
        ▼
[Analytics Agent] ──→ Tracks conversion, ROI, token costs
        │               └── LLM generates insights
        ▼
Admin views Audit Log + Observability Dashboard
```
