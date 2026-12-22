from typing import Annotated, Any, Dict, List, Optional, TypedDict
from langgraph.graph.message import add_messages


class TripState(TypedDict, total=False):
    """Shared state passed between agents in the TripMate AI LangGraph workflow."""

    messages: Annotated[List[Any], add_messages]
    user_request: str
    origin: Optional[str]
    destination: Optional[str]
    start_date: Optional[str]
    end_date: Optional[str]
    travelers: int
    budget_usd: Optional[float]
    preferences: List[str]
    agent_outputs: Dict[str, Any]
    completed_agents: List[str]
    next_agent: str
    final_response: str
