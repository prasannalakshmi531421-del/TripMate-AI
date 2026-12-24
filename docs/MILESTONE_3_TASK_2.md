# Milestone 3 — Task 2: AI-Powered Itinerary and Final Response

## 1. Itinerary Generation Agent (`itinerary_agent_node`)

- **File**: `backend/app/agents/itinerary_agent.py`
- **Groq LLM Integration**: Uses `get_groq_llm(temperature=0.4)` from `backend/app/services/llm.py`.
- **Inputs**: `user_request`, `origin`/`destination`, `start_date`, `end_date`, `travelers`, `budget_usd`, `preferences`, `flight_research`, `hotel_research`, and Tavily web research.
- **Outputs**: Generates a Morning / Afternoon / Evening day-by-day schedule with practical recommendations, stores it in `itinerary_plan` and `agent_outputs["itinerary"]`, and records token usage in `llm_usage["itinerary"]`.

## 2. Final Response Agent (`final_response_agent_node`)

- **File**: `backend/app/agents/final_response_agent.py`
- **Responsibilities**: Reads `flight_research`, `hotel_research`, `itinerary_plan`, and original travel requirements from `TravelState`; synthesizes a structured travel plan via Groq LLM (`temperature=0.3`); clearly identifies unavailable or missing information; stores `final_plan`, `final_response`, `llm_usage["final_response"]`, and appends `AIMessage(content=final_text)`.

## 3. Four-Node LangGraph Workflow (`build_trip_graph`)

- **File**: `backend/app/graph/workflow.py`
- **Registered Nodes**:
  1. `flights` (`flights_agent_node`)
  2. `hotels` (`hotels_agent_node`)
  3. `itinerary` (`itinerary_agent_node`)
  4. `final_response` (`final_response_agent_node`)
- **Edges**: `START -> flights -> hotels -> itinerary -> final_response -> END`
- **Compilation**: `graph.compile(checkpointer=checkpointer)`
