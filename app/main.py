import logging
import uuid
from contextlib import asynccontextmanager
from pathlib import Path
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from langchain_core.messages import HumanMessage
from app.config import get_settings
from app.db.checkpointer import get_checkpointer
from app.graph.workflow import build_trip_graph
from app.models.schemas import ThreadHistoryResponse, TripPlanRequest, TripPlanResponse

settings = get_settings()
logging.basicConfig(
    level=getattr(logging, settings.log_level.upper(), logging.INFO),
    format="%(asctime)s | %(levelname)s | %(name)s | %(message)s",
)
logger = logging.getLogger(__name__)

BASE_DIR = Path(__file__).resolve().parent.parent
STATIC_DIR = BASE_DIR / "static"


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Initialize checkpointer and compiled LangGraph workflow on startup."""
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

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

if STATIC_DIR.exists():
    app.mount("/static", StaticFiles(directory=str(STATIC_DIR)), name="static")


@app.get("/", include_in_schema=False)
async def serve_frontend():
    index_file = STATIC_DIR / "index.html"
    if not index_file.exists():
        raise HTTPException(status_code=404, detail="Frontend not found.")
    return FileResponse(str(index_file))


@app.get("/health")
async def health_check():
    return {"status": "ok", "app": settings.app_name}


@app.post("/api/plan", response_model=TripPlanResponse)
async def plan_trip(request: TripPlanRequest):
    """Run or continue a multi-agent travel planning session."""
    thread_id = request.thread_id or str(uuid.uuid4())
    config = {"configurable": {"thread_id": thread_id}}

    initial_state = {
        "messages": [HumanMessage(content=request.message)],
        "user_request": request.message,
        "origin": request.origin,
        "destination": request.destination,
        "start_date": request.start_date,
        "end_date": request.end_date,
        "travelers": request.travelers or 1,
        "budget_usd": request.budget_usd,
        "preferences": request.preferences or [],
        "completed_agents": [],
        "agent_outputs": {},
    }

    try:
        result = await app.state.graph.ainvoke(initial_state, config=config)
        return TripPlanResponse(
            thread_id=thread_id,
            reply=result.get("final_response", "No response generated."),
            agent_outputs=result.get("agent_outputs", {}),
            completed_agents=result.get("completed_agents", []),
        )
    except Exception as exc:
        logger.exception("Error executing trip planning workflow: %s", exc)
        raise HTTPException(status_code=500, detail=f"Workflow execution failed: {exc}")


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
