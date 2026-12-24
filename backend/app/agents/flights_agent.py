import logging
from langchain_core.messages import HumanMessage, SystemMessage
from app.agents.state import TravelState
from app.services.aviationstack import search_flights
from app.services.llm import get_groq_llm
from app.services.tavily_search import search_travel_info

logger = logging.getLogger(__name__)


async def flights_agent_node(state: TravelState) -> TravelState:
    """Specialized agent for flight search and routing recommendations."""
    origin = state.get("origin") or "Unknown"
    destination = state.get("destination") or "Unknown"
    start_date = state.get("start_date") or "Flexible"
    end_date = state.get("end_date") or "Flexible"
    travelers = state.get("travelers", 1)
    language = state.get("preferred_language") or "en"
    currency = state.get("preferred_currency") or "INR"

    aviation_data = await search_flights(origin_iata=origin, destination_iata=destination, limit=5)
    tavily_query = f"best flights from {origin} to {destination} {start_date} airlines price"
    web_data = await search_travel_info(tavily_query, max_results=3)

    llm = get_groq_llm(temperature=0.2)
    prompt = (
        f"You are the Flights Specialist Agent for TripMate AI.\n"
        f"Trip: {origin} -> {destination}\n"
        f"Dates: {start_date} to {end_date} | Travelers: {travelers}\n"
        f"Respond in language code: {language} | Display currency: {currency}\n"
        f"User Request: {state.get('user_request', '')}\n\n"
        f"AviationStack API Data: {aviation_data}\n"
        f"Tavily Web Research: {web_data}\n\n"
        "Provide a clear, structured summary of flight options, recommended airlines, "
        "typical flight duration, and booking tips. Clearly distinguish retrieved AviationStack "
        "flight data from Tavily web research. Never fabricate flight availability, flight numbers, "
        "or confirmed prices; if live API data is unavailable or empty, state that explicitly."
    )

    llm_usage = dict(state.get("llm_usage") or {})
    try:
        response = await llm.ainvoke(
            [
                SystemMessage(content="You are an expert airline and flight routing specialist."),
                HumanMessage(content=prompt),
            ]
        )
        summary = response.content
        meta = getattr(response, "response_metadata", None) or {}
        tok = meta.get("token_usage") or getattr(response, "usage_metadata", None) or {}
        llm_usage["flights"] = {
            "model": meta.get("model_name", "groq"),
            "prompt_tokens": tok.get("prompt_tokens", tok.get("input_tokens", 0)),
            "completion_tokens": tok.get("completion_tokens", tok.get("output_tokens", 0)),
            "total_tokens": tok.get("total_tokens", 0),
        }
    except Exception as exc:
        logger.exception("Flights agent LLM error: %s", exc)
        summary = f"Unable to generate flight summary due to LLM error: {exc}"

    flight_research = {
        "summary": summary,
        "flights": aviation_data.get("flights", []),
        "source": aviation_data.get("source", "aviationstack"),
        "error": aviation_data.get("error"),
        "web_sources": [r.get("url") for r in web_data.get("results", []) if r.get("url")],
    }

    outputs = dict(state.get("agent_outputs") or {})
    outputs["flights"] = {
        "summary": summary,
        "aviationstack_raw": aviation_data,
        "web_sources": flight_research["web_sources"],
    }
    completed = list(state.get("completed_agents") or [])
    if "flights" not in completed:
        completed.append("flights")

    return {
        "flight_research": flight_research,
        "llm_usage": llm_usage,
        "agent_outputs": outputs,
        "completed_agents": completed,
    }
