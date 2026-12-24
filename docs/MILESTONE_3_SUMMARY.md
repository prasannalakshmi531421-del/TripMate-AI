# Milestone 3 — Summary of Six Specified Sub-Tasks

## Implementation Summary

- **Sub-task 1.1 (`TravelState`)**: Defined in `backend/app/agents/state.py` with `messages` (`add_messages`), user requirements, `flight_research`, `hotel_research`, `itinerary_plan`, `llm_usage`, `final_plan`, `agent_outputs`, `completed_agents`, and `final_response`.
- **Sub-task 1.2 (Flight & Hotel Agents)**: `flights_agent_node` and `hotels_agent_node` retrieve AviationStack and Tavily data, store structured results and source URLs in `TravelState`, and track `llm_usage`.
- **Sub-task 2.1 (Itinerary Agent)**: `itinerary_agent_node` uses Groq LLM (`get_groq_llm`) with `flight_research`, `hotel_research`, and user requirements to generate a Morning/Afternoon/Evening day-by-day schedule.
- **Sub-task 2.2 (Final Response Agent & 4-Node Workflow)**: `final_response_agent_node` synthesizes `final_plan` and `final_response`. `build_trip_graph` registers exactly 4 nodes (`flights`, `hotels`, `itinerary`, `final_response`) connected `START -> flights -> hotels -> itinerary -> final_response -> END`.
- **Sub-task 3.1 (AviationStack & Tavily)**: Integrated via `AVIATIONSTACK_API_KEY` and `TAVILY_API_KEY` with structured error handling and no fabricated data.
- **Sub-task 3.2 (PostgreSQL & `AsyncPostgresSaver`)**: Configured in `backend/app/db/checkpointer.py` using `DATABASE_URL` with `AsyncConnectionPool`, `AsyncPostgresSaver.setup()`, and `MemorySaver` fallback when `DATABASE_URL` is unset.

## Modified / Created Files

- `backend/app/agents/state.py`
- `backend/app/agents/flights_agent.py`
- `backend/app/agents/hotels_agent.py`
- `backend/app/agents/itinerary_agent.py`
- `backend/app/agents/final_response_agent.py` (created)
- `backend/app/graph/workflow.py`
- `backend/app/db/checkpointer.py`

## Dependencies

No new dependencies were added; `requirements.txt` already includes all required packages.

## Actual Test Results

- `REGISTERED_NODES`: `['flights', 'hotels', 'itinerary', 'final_response']`
- `COMPLETED_AGENTS`: `['flights', 'hotels', 'itinerary', 'final_response']`
- `HAS_FLIGHT_RESEARCH`: `True`, `HAS_HOTEL_RESEARCH`: `True`, `HAS_ITINERARY_PLAN`: `True`, `HAS_FINAL_PLAN`: `True`
- `LLM_USAGE_KEYS`: `['flights', 'hotels', 'itinerary']` (`final_response` hit Groq's 8000 TPM rate limit and triggered the graceful fallback, producing `FINAL_RESPONSE_LEN: 26458`)
- `CHECKPOINT_SAVED_THREAD`: `test-thread-m3`, `CHECKPOINT_MESSAGES_COUNT`: `2` (verified with `MemorySaver` because `DATABASE_URL` is not configured locally)
- `AVIATIONSTACK_RES`: 2 flights returned, `error: None`
- `TAVILY_RES`: 2 results returned, `error: None`

## Remaining Limitations

- `DATABASE_URL` is not configured in the local `.env`, so live PostgreSQL checkpoint persistence (`AsyncPostgresSaver`) could not be tested locally.
- Groq's on-demand 8,000 TPM limit on `openai/gpt-oss-120b` can be exceeded during the 4th LLM call (`final_response_agent_node`), triggering its fallback compilation.
