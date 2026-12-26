# SponsorAI — Agentic AI-Powered Sponsorship Marketplace

An AI-powered platform that connects colleges, hackathon organizers, and skill development program coordinators with the right sponsors using a multi-agent AI system.

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, Vite 5, TypeScript, Tailwind CSS 3, Radix UI, Zustand, Recharts, Sonner |
| Backend | FastAPI, Uvicorn, SQLAlchemy 2, Alembic, Pydantic 2 |
| Auth | JWT (python-jose) + bcrypt (passlib), role-based access (admin / organizer / sponsor) |
| Relational DB | SQLite for local development, PostgreSQL for deployment (`DATABASE_URL`) |
| Vector DB | ChromaDB (embedded, persistent) with `all-MiniLM-L6-v2` sentence-transformer embeddings |
| LLM Gateway | LiteLLM → Groq |
| Observability | Langfuse (enabled when `LANGFUSE_*` keys are set) |
| Tools | Tavily web search and SendGrid email, both fall back to mock/log output without keys |
| UI theme | Futuristic dark theme: neon cyan/violet accents, grid background, glass cards |
| Deployment target | Vercel (frontend) + Railway/Render (backend, `backend/Dockerfile`) |

## Project Structure

```
sponsorai/
├── frontend/          # React + Vite app
├── backend/           # FastAPI app
│   ├── agents/        # AI agents (discovery, matchmaking, communication, analytics)
│   ├── auth/          # JWT auth & RBAC
│   ├── governance/    # Guardrails & audit trail
│   ├── llm/           # LiteLLM gateway
│   ├── memory/        # ChromaDB vector store
│   ├── models/        # SQLAlchemy ORM models
│   ├── routers/       # FastAPI route handlers
│   ├── schemas/       # Pydantic schemas
│   └── tools/         # MCP tool stubs (web search, email)
└── README.md
```

## Quick Start

### Prerequisites

- Node.js 18+
- Python 3.11+
- PostgreSQL 15+

### Backend Setup

```bash
cd backend
python -m venv venv
# Windows
venv\Scripts\activate
# Mac/Linux
source venv/bin/activate

pip install -r requirements.txt

# Copy and fill in env vars
cp .env.example .env

# Run migrations
alembic upgrade head

# Seed demo data
python seed.py

# Start server
uvicorn main:app --reload
```

### Frontend Setup

```bash
cd frontend
npm install

# Copy and fill in env vars
cp .env.example .env

npm run dev
```

### Environment Variables

**Backend `.env`:**
```
GROQ_API_KEY=your_groq_api_key
DATABASE_URL=postgresql://user:password@localhost:5432/sponsorai
LANGFUSE_PUBLIC_KEY=your_langfuse_public_key
LANGFUSE_SECRET_KEY=your_langfuse_secret_key
LANGFUSE_HOST=https://cloud.langfuse.com
SECRET_KEY=your_jwt_secret_key_min_32_chars
TAVILY_API_KEY=your_tavily_api_key_optional
SENDGRID_API_KEY=your_sendgrid_api_key_optional
```

**Frontend `.env`:**
```
VITE_API_BASE_URL=http://localhost:8000
```

## Agents

All agents call Groq through LiteLLM. Model constants live in `backend/llm/gateway.py`
and are currently all set to `groq/qwen/qwen3.8-27b`, because it was the only model with JSON-mode
support on the project's key. Change a constant to point an agent at a different model.

| Agent | Model constant | Purpose |
|---|---|---|
| Discovery Agent | `DISCOVERY_MODEL` | Finds potential sponsors for an event |
| Matchmaking Agent | `MATCHMAKING_MODEL` | Scores sponsor-event compatibility (ChromaDB similarity + LLM) |
| Communication Agent | `COMMUNICATION_MODEL` | Generates sponsorship proposals (human approval required) |
| Analytics Agent | `ANALYTICS_MODEL` | Computes insights and ROI metrics |
| Guardrails | `GUARDRAIL_MODEL` | Content-safety check on generated proposals |

## Dashboards

- `/admin` — Platform overview, observability, audit log, agent overrides
- `/organizer` — Event management, agent pipeline, proposal approvals
- `/sponsor` — Inbound proposals, matched events, response tracking

## Hackathon Criteria Coverage

- ✅ Working Agentic AI Dashboard (3 role dashboards)
- ✅ Multi-Agent System (4 specialized agents)
- ✅ LLM routing via LiteLLM (per-agent model constants, Groq provider)
- ✅ MCP Tool Integration (Web Search + Email MCP)
- ✅ Memory & Vector DB (ChromaDB)
- ✅ LLM Gateway & Cost Monitoring (LiteLLM + token dashboard)
- ✅ Observability (Langfuse traces)
- ✅ Guardrails & Human-in-the-Loop (content moderation + proposal approval)
- ✅ AI Governance (RBAC + audit trail + agent permissions)
- ⏳ Deployed Application (deployment files are ready: `frontend/vercel.json`, `backend/Dockerfile`)
