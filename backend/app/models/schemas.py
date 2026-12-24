from typing import Any, Dict, List, Optional
from pydantic import BaseModel, Field


class TripPlanRequest(BaseModel):
    """Incoming request for planning or continuing a trip conversation."""

    thread_id: Optional[str] = Field(
        default=None,
        description="Unique conversation thread ID for persistence. Generated if omitted.",
    )
    message: str = Field(
        ...,
        min_length=1,
        description="User travel request or follow-up message.",
    )
    origin: Optional[str] = Field(default=None, description="Departure city or IATA code.")
    destination: Optional[str] = Field(default=None, description="Destination city or IATA code.")
    start_date: Optional[str] = Field(default=None, description="Trip start date (YYYY-MM-DD).")
    end_date: Optional[str] = Field(default=None, description="Trip end date (YYYY-MM-DD).")
    travelers: Optional[int] = Field(default=1, ge=1, description="Number of travelers.")
    budget_usd: Optional[float] = Field(default=None, ge=0, description="Target budget in USD.")
    budget_inr: Optional[float] = Field(default=None, ge=0, description="Target budget in INR.")
    preferred_language: str = Field(default="en", description="Preferred response language code.")
    preferred_currency: str = Field(default="INR", description="Preferred display currency.")
    preferences: Optional[List[str]] = Field(
        default_factory=list,
        description="Travel preferences (e.g., food, culture, adventure, luxury).",
    )


class AgentExecutionSummary(BaseModel):
    """Summary of an individual agent's output."""

    agent: str
    status: str
    summary: str


class TripPlanResponse(BaseModel):
    """Response returned by the TripMate AI backend."""

    thread_id: str
    reply: str
    agent_outputs: Dict[str, Any] = Field(default_factory=dict)
    completed_agents: List[str] = Field(default_factory=list)


class ThreadHistoryResponse(BaseModel):
    """Persisted conversation state for a given thread_id."""

    thread_id: str
    messages: List[Dict[str, str]] = Field(default_factory=list)
    agent_outputs: Dict[str, Any] = Field(default_factory=dict)


class ThreadSummary(BaseModel):
    """Summary metadata for a saved trip planning session."""

    thread_id: str
    title: str
    origin: Optional[str] = None
    destination: Optional[str] = None
    start_date: Optional[str] = None
    end_date: Optional[str] = None
    travelers: int = 1
    budget_usd: Optional[float] = None
    updated_at: str


class UserProfile(BaseModel):
    """Persistent user profile and localization preferences."""

    full_name: str = "Explorer"
    email: str = ""
    avatar_data: str = ""
    phone: str = ""
    country: str = "India"
    preferred_language: str = "en"
    preferred_currency: str = "INR"
    travel_interests: str = "Cultural exploration, Food & culinary"
    default_budget: float = 150000.0
    notifications_enabled: bool = True
    compact_mode: bool = False
