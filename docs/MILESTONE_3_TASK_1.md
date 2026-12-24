# Milestone 3 — Task 1: Shared Workflow State and Specialised Agents

## 1. Shared Workflow State (`TravelState`)

Defined in `backend/app/agents/state.py` as a `TypedDict` (`total=False`, with `TripState = TravelState` alias):

| Field | Type | Purpose |
| :--- | :--- | :--- |
| `messages` | `Annotated[List[Any], add_messages]` | Conversation history managed by LangGraph's `add_messages` reducer. |
| `user_request` | `str` | Original user travel query. |
| `origin` | `Optional[str]` | Departure city or 3-letter IATA code. |
| `destination` | `Optional[str]` | Target destination. |
| `start_date` | `Optional[str]` | Trip start date. |
| `end_date` | `Optional[str]` | Trip end date. |
| `travelers` | `int` | Number of travelers. |
| `budget_usd` | `Optional[float]` | Optional target budget in USD. |
| `preferences` | `List[str]` | User interests and accommodation preferences. |
| `flight_research` | `Optional[Dict[str, Any]]` | Structured flight results from `flights_agent_node`. |
| `hotel_research` | `Optional[Dict[str, Any]]` | Structured hotel research and source URLs from `hotels_agent_node`. |
| `itinerary_plan` | `Optional[Dict[str, Any]]` | Generated day-by-day itinerary from `itinerary_agent_node`. |
| `llm_usage` | `Dict[str, Any]` | Per-agent Groq LLM token usage (`model`, `prompt_tokens`, `completion_tokens`, `total_tokens`). |
| `final_plan` | `Optional[Dict[str, Any]]` | Structured final travel plan assembled by `final_response_agent_node`. |
| `agent_outputs` | `Dict[str, Any]` | Per-agent output dictionary preserved for API compatibility. |
| `completed_agents` | `List[str]` | Ordered list of completed agent node names. |
| `final_response` | `str` | Synthesized markdown travel plan. |

## 2. Specialised Agents

1. **Flight Research Agent** (`backend/app/agents/flights_agent.py` — `flights_agent_node`):
   - Queries AviationStack (`search_flights`) and Tavily (`search_travel_info`).
   - Stores structured results in `flight_research`, updates `llm_usage["flights"]`, and handles missing keys or API errors without fabricating data.
2. **Hotel Research Agent** (`backend/app/agents/hotels_agent.py` — `hotels_agent_node`):
   - Queries Tavily (`search_travel_info`) using destination and preferences.
   - Extracts hotel research results and source URLs into `hotel_research`, updates `llm_usage["hotels"]`, and handles empty results or errors.
