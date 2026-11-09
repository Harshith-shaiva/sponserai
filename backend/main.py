from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from routers import auth, agents, analytics, admin, events, sponsors
from llm.gateway import init_llm_gateway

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

# Initialize LiteLLM + Langfuse on startup
@app.on_event("startup")
async def startup_event():
    init_llm_gateway()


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
