import json
import logging
import uuid
from contextlib import asynccontextmanager
from datetime import datetime, timezone
from pathlib import Path
from typing import List
from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from langchain_core.messages import HumanMessage
from app.config import get_settings
from app.db.checkpointer import get_checkpointer
from app.graph.workflow import build_trip_graph
from app.models.schemas import (
    ThreadHistoryResponse,
    ThreadSummary,
    TripPlanRequest,
    TripPlanResponse,
    UserProfile,
)
from app.services.currency import get_exchange_rate

settings = get_settings()
logging.basicConfig(
    level=getattr(logging, settings.log_level.upper(), logging.INFO),
    format="%(asctime)s | %(levelname)s | %(name)s | %(message)s",
)
logger = logging.getLogger(__name__)

BASE_DIR = Path(__file__).resolve().parent.parent.parent
FRONTEND_DIST_DIR = BASE_DIR / "frontend" / "dist"
PROFILE_FILE = BASE_DIR / "backend" / "data" / "profile.json"
SESSIONS_FILE = BASE_DIR / "backend" / "data" / "sessions.json"


def _load_sessions() -> dict[str, ThreadSummary]:
    if SESSIONS_FILE.exists():
        try:
            raw = json.loads(SESSIONS_FILE.read_text(encoding="utf-8"))
            if isinstance(raw, dict):
                return {k: ThreadSummary(**v) for k, v in raw.items()}
        except Exception as exc:
            logger.warning("Failed to load sessions.json: %s", exc)
    return {}


def _save_sessions(sessions: dict[str, ThreadSummary]) -> None:
    SESSIONS_FILE.parent.mkdir(parents=True, exist_ok=True)
    payload = {k: v.model_dump() for k, v in sessions.items()}
    SESSIONS_FILE.write_text(json.dumps(payload, indent=2), encoding="utf-8")


def _load_profile() -> UserProfile:
    if PROFILE_FILE.exists():
        try:
            return UserProfile(**json.loads(PROFILE_FILE.read_text(encoding="utf-8")))
        except Exception as exc:
            logger.warning("Failed to load profile.json: %s", exc)
    return UserProfile()


def _save_profile(profile: UserProfile) -> None:
    PROFILE_FILE.parent.mkdir(parents=True, exist_ok=True)
    PROFILE_FILE.write_text(profile.model_dump_json(indent=2), encoding="utf-8")


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Initialize checkpointer, session store, and compiled LangGraph workflow on startup."""
    app.state.sessions = _load_sessions()
    async with get_checkpointer() as checkpointer:
        app.state.checkpointer = checkpointer
        app.state.graph = build_trip_graph(checkpointer=checkpointer)
        logger.info("%s started successfully.", settings.app_name)
        yield


app = FastAPI(
    title=settings.app_name,
    description="Intelligent Multi-Agent Travel Planning and Recommendation System",
    version="1.0.0",
    lifespan=lifespan,
)

cors_origins = [
    origin.strip()
    for origin in settings.cors_origins.split(",")
    if origin.strip()
] or ["*"]

app.add_middleware(
    CORSMiddleware,
    allow_origins=cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

if FRONTEND_DIST_DIR.exists():
    app.mount("/assets", StaticFiles(directory=str(FRONTEND_DIST_DIR / "assets")), name="assets")


@app.get("/", include_in_schema=False)
async def serve_frontend():
    index_file = FRONTEND_DIST_DIR / "index.html"
    if not index_file.exists():
        return {"message": "TripMate AI API is running. Start the React frontend or build frontend/dist."}
    return FileResponse(str(index_file))


@app.get("/health")
async def health_check():
    return {"status": "ok", "app": settings.app_name}


@app.get("/api/health/services")
async def services_health():
    """Verify external service credentials and connectivity without exposing API keys."""
    import asyncio
    import httpx
    from tavily import TavilyClient

    results = {}

    # 1. Groq LLM
    if not settings.groq_api_key.strip():
        results["groq"] = "Missing API key"
    else:
        try:
            async with httpx.AsyncClient(timeout=8.0) as client:
                r = await client.get(
                    "https://api.groq.com/openai/v1/models",
                    headers={"Authorization": f"Bearer {settings.groq_api_key.strip()}"},
                )
            if r.status_code == 200:
                results["groq"] = "Connected"
            elif r.status_code in (401, 403):
                results["groq"] = "Authentication failed"
            else:
                results["groq"] = "Service unavailable"
        except Exception:
            results["groq"] = "Service unavailable"

    # 2. AviationStack
    if not settings.aviationstack_api_key.strip():
        results["aviationstack"] = "Missing API key"
    else:
        try:
            url = f"{settings.aviationstack_base_url.rstrip('/')}/flights"
            async with httpx.AsyncClient(timeout=8.0) as client:
                r = await client.get(
                    url,
                    params={"access_key": settings.aviationstack_api_key.strip(), "limit": 1},
                )
            data = r.json() if r.status_code == 200 else {}
            if r.status_code == 200 and "error" not in data:
                results["aviationstack"] = "Connected"
            elif r.status_code in (401, 403) or (data.get("error", {}).get("code") in ("invalid_access_key", "missing_access_key")):
                results["aviationstack"] = "Authentication failed"
            else:
                results["aviationstack"] = "Service unavailable"
        except Exception:
            results["aviationstack"] = "Service unavailable"

    # 3. Tavily
    if not settings.tavily_api_key.strip():
        results["tavily"] = "Missing API key"
    else:
        try:
            def _ping_tavily():
                TavilyClient(api_key=settings.tavily_api_key.strip()).search(
                    query="test", max_results=1
                )
            await asyncio.to_thread(_ping_tavily)
            results["tavily"] = "Connected"
        except Exception as exc:
            msg = str(exc).lower()
            if "unauthorized" in msg or "invalid" in msg or "401" in msg:
                results["tavily"] = "Authentication failed"
            else:
                results["tavily"] = "Service unavailable"

    # 4. PostgreSQL Checkpointer
    cp_name = type(app.state.checkpointer).__name__
    if cp_name == "AsyncPostgresSaver":
        results["postgresql"] = "Connected"
    elif settings.postgres_uri and settings.postgres_uri.strip():
        results["postgresql"] = "Unavailable (using MemorySaver fallback)"
    else:
        results["postgresql"] = "Not configured (using MemorySaver fallback)"

    return {
        "env_file_expected": "backend/.env for local development; Render service environment in production",
        "configuration": {
            "groq_api_key_configured": bool(settings.groq_api_key.strip()),
            "aviationstack_api_key_configured": bool(settings.aviationstack_api_key.strip()),
            "tavily_api_key_configured": bool(settings.tavily_api_key.strip()),
            "database_url_configured": bool(settings.postgres_uri and settings.postgres_uri.strip()),
            "cors_origins_restricted": "*" not in cors_origins,
        },
        "services": results,
    }


@app.get("/api/profile", response_model=UserProfile)
async def get_profile():
    """Retrieve saved user profile and localization preferences."""
    return _load_profile()


@app.put("/api/profile", response_model=UserProfile)
async def update_profile(profile: UserProfile):
    """Save user profile and localization preferences."""
    _save_profile(profile)
    return profile


@app.get("/api/currency/rate")
async def currency_rate(
    from_currency: str = Query(default="USD"),
    to_currency: str = Query(default="INR"),
):
    """Get exchange rate between two currencies."""
    return await get_exchange_rate(from_currency, to_currency)


@app.post("/api/plan", response_model=TripPlanResponse)
async def plan_trip(request: TripPlanRequest):
    """Run or continue a multi-agent travel planning session."""
    if not settings.groq_api_key.strip():
        raise HTTPException(
            status_code=503,
            detail="AI service is not configured: GROQ_API_KEY is missing.",
        )

    thread_id = request.thread_id or str(uuid.uuid4())
    config = {"configurable": {"thread_id": thread_id}}

    previous_state = {}
    if request.thread_id:
        try:
            snapshot = await app.state.graph.aget_state(config)
            previous_state = snapshot.values if snapshot else {}
        except Exception as exc:
            logger.warning("Could not restore state for thread %s: %s", thread_id, exc)

    budget_inr = request.budget_inr
    if budget_inr is None:
        budget_inr = previous_state.get("budget_inr")

    initial_state = {
        "messages": [HumanMessage(content=request.message)],
        "user_request": request.message,
        "origin": request.origin or previous_state.get("origin"),
        "destination": request.destination or previous_state.get("destination"),
        "start_date": request.start_date or previous_state.get("start_date"),
        "end_date": request.end_date or previous_state.get("end_date"),
        "travelers": request.travelers or previous_state.get("travelers", 1),
        "budget_usd": request.budget_usd or previous_state.get("budget_usd"),
        "budget_inr": budget_inr,
        "preferred_language": request.preferred_language,
        "preferred_currency": request.preferred_currency,
        "preferences": request.preferences or previous_state.get("preferences") or [],
    }

    try:
        result = await app.state.graph.ainvoke(initial_state, config=config)
        title = (
            f"{request.origin or 'Trip'} → {request.destination}"
            if request.destination
            else request.message[:48]
        )
        app.state.sessions[thread_id] = ThreadSummary(
            thread_id=thread_id,
            title=title,
            origin=request.origin,
            destination=request.destination,
            start_date=request.start_date,
            end_date=request.end_date,
            travelers=request.travelers or 1,
            budget_usd=request.budget_usd,
            updated_at=datetime.now(timezone.utc).isoformat(),
        )
        _save_sessions(app.state.sessions)
        return TripPlanResponse(
            thread_id=thread_id,
            reply=result.get("final_response", "No response generated."),
            agent_outputs=result.get("agent_outputs", {}),
            completed_agents=result.get("completed_agents", []),
        )
    except Exception as exc:
        logger.exception("Error executing trip planning workflow: %s", exc)
        raise HTTPException(status_code=500, detail=f"Workflow execution failed: {exc}")


@app.get("/api/threads", response_model=List[ThreadSummary])
async def list_threads():
    """List saved trip planning sessions ordered by most recently updated."""
    sessions = list(app.state.sessions.values())
    sessions.sort(key=lambda s: s.updated_at, reverse=True)
    return sessions


@app.get("/api/threads/{thread_id}", response_model=ThreadHistoryResponse)
async def get_thread_history(thread_id: str):
    """Retrieve persisted conversation state for a given thread_id."""
    config = {"configurable": {"thread_id": thread_id}}
    try:
        snapshot = await app.state.graph.aget_state(config)
        values = snapshot.values if snapshot else {}
        raw_messages = values.get("messages", [])
        messages = [
            {
                "role": getattr(msg, "type", "unknown"),
                "content": getattr(msg, "content", str(msg)),
            }
            for msg in raw_messages
        ]
        return ThreadHistoryResponse(
            thread_id=thread_id,
            messages=messages,
            agent_outputs=values.get("agent_outputs", {}),
        )
    except Exception as exc:
        logger.exception("Error fetching thread %s: %s", thread_id, exc)
        raise HTTPException(status_code=500, detail=f"Failed to retrieve thread: {exc}")
