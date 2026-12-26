import os
import threading
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles

from database import Base, engine
import models.models  # noqa: F401  (registers tables on Base.metadata)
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
    Base.metadata.create_all(bind=engine)
    if os.getenv("SEED_DEMO") == "1":
        try:
            from seed_dummy import seed_dummy
            seed_dummy()
        except Exception as exc:  # non-fatal — site still works without demo data
            print(f"Demo seed skipped: {exc}")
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


# --- Serve the built React app (present only in the single-service Docker image) ---
_STATIC_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "static")
if os.path.isdir(_STATIC_DIR):
    app.mount("/assets", StaticFiles(directory=os.path.join(_STATIC_DIR, "assets")), name="assets")

    @app.get("/{full_path:path}", include_in_schema=False)
    def spa_fallback(full_path: str):
        candidate = os.path.abspath(os.path.join(_STATIC_DIR, full_path))
        if full_path and candidate.startswith(_STATIC_DIR) and os.path.isfile(candidate):
            return FileResponse(candidate)
        return FileResponse(os.path.join(_STATIC_DIR, "index.html"))
