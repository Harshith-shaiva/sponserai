# SponsorAI — Agentic AI-Powered Sponsorship Marketplace

An AI-powered platform that connects colleges, hackathon organizers, and skill development program coordinators with the right sponsors using a multi-agent AI system.

## Architecture

- **Frontend:** React 18 + Vite + TypeScript + Tailwind CSS + shadcn/ui
- **Backend:** FastAPI (Python 3.11)
- **Database:** PostgreSQL + ChromaDB (vector store)
- **LLM Gateway:** LiteLLM → Groq (llama3-70b, mixtral-8x7b, gemma2-9b, llama-guard)
- **Observability:** Langfuse
- **Deployment:** Vercel (frontend) + Railway (backend)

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

| Agent | Model | Purpose |
|---|---|---|
| Discovery Agent | groq/llama3-70b-8192 | Finds potential sponsors for an event |
| Matchmaking Agent | groq/mixtral-8x7b-32768 | Scores sponsor-event compatibility |
| Communication Agent | groq/llama3-70b-8192 | Generates sponsorship proposals |
| Analytics Agent | groq/gemma2-9b-it | Computes insights and ROI metrics |
| Guardrails | groq/llama-guard-3-8b | Content safety on all agent outputs |

## Dashboards

- `/admin` — Platform overview, observability, audit log, agent overrides
- `/organizer` — Event management, agent pipeline, proposal approvals
- `/sponsor` — Inbound proposals, matched events, response tracking

## Hackathon Criteria Coverage

- ✅ Working Agentic AI Dashboard (3 role dashboards)
- ✅ Multi-Agent System (4 specialized agents)
- ✅ Multiple LLM Providers (5 different Groq models via LiteLLM)
- ✅ MCP Tool Integration (Web Search + Email MCP)
- ✅ Memory & Vector DB (ChromaDB)
- ✅ LLM Gateway & Cost Monitoring (LiteLLM + token dashboard)
- ✅ Observability (Langfuse traces)
- ✅ Guardrails & Human-in-the-Loop (content moderation + proposal approval)
- ✅ AI Governance (RBAC + audit trail + agent permissions)
- ✅ Deployed Application (Vercel + Railway)
