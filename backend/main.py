import threading
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from routers import auth, agents, analytics, admin, events, sponsors

app = FastAPI(
    title="SponsorAI API",
    description="Agentic AI-Powered Sponsorship Marketplace",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def _prewarm():
    """Pre-import litellm in a background thread so the first user request is fast."""
    try:
        from llm.gateway import init_llm_gateway
        init_llm_gateway()
    except Exception:
        pass  # non-fatal — will retry on first real request


@app.on_event("startup")
async def startup_event():
    threading.Thread(target=_prewarm, daemon=True).start()



# Routers
app.include_router(auth.router, prefix="/auth", tags=["Auth"])
app.include_router(events.router, prefix="/events", tags=["Events"])
app.include_router(sponsors.router, prefix="/sponsors", tags=["Sponsors"])
app.include_router(agents.router, prefix="/agents", tags=["Agents"])
app.include_router(analytics.router, prefix="/analytics", tags=["Analytics"])
app.include_router(admin.router, prefix="/admin", tags=["Admin"])


@app.get("/health")
def health_check():
    return {"status": "ok", "service": "SponsorAI API"}
