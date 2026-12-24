from typing import Annotated, Any, Dict, List, Optional, TypedDict
from langgraph.graph.message import add_messages


class TravelState(TypedDict, total=False):
    """Shared workflow state passed between the four specialised TripMate AI agents."""

    messages: Annotated[List[Any], add_messages]
    user_request: str
    origin: Optional[str]
    destination: Optional[str]
    start_date: Optional[str]
    end_date: Optional[str]
    travelers: int
    budget_usd: Optional[float]
    budget_inr: Optional[float]
    preferred_language: str
    preferred_currency: str
    preferences: List[str]
    flight_research: Optional[Dict[str, Any]]
    hotel_research: Optional[Dict[str, Any]]
    itinerary_plan: Optional[Dict[str, Any]]
    llm_usage: Dict[str, Any]
    final_plan: Optional[Dict[str, Any]]
    agent_outputs: Dict[str, Any]
    completed_agents: List[str]
    final_response: str


# Backward-compatible alias
TripState = TravelState
