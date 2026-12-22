import logging
from langchain_core.messages import HumanMessage, SystemMessage
from app.agents.state import TripState
from app.services.aviationstack import search_flights
from app.services.llm import get_groq_llm
from app.services.tavily_search import search_travel_info

logger = logging.getLogger(__name__)


async def flights_agent_node(state: TripState) -> TripState:
    """Specialized agent for flight search and routing recommendations."""
    origin = state.get("origin") or "Unknown"
    destination = state.get("destination") or "Unknown"
    start_date = state.get("start_date") or "Flexible"
    end_date = state.get("end_date") or "Flexible"
    travelers = state.get("travelers", 1)

    aviation_data = await search_flights(origin_iata=origin, destination_iata=destination, limit=5)
    tavily_query = f"best flights from {origin} to {destination} {start_date} airlines price"
    web_data = await search_travel_info(tavily_query, max_results=3)

    llm = get_groq_llm(temperature=0.2)
    prompt = (
        f"You are the Flights Specialist Agent for TripMate AI.\n"
        f"Trip: {origin} -> {destination}\n"
        f"Dates: {start_date} to {end_date} | Travelers: {travelers}\n"
        f"User Request: {state.get('user_request', '')}\n\n"
        f"AviationStack API Data: {aviation_data}\n"
        f"Tavily Web Research: {web_data}\n\n"
        "Provide a clear, structured summary of flight options, recommended airlines, "
        "typical flight duration, and booking tips. If live API data is unavailable, "
        "clearly state that and use the web research and general aviation knowledge."
    )

    try:
        response = await llm.ainvoke(
            [
                SystemMessage(content="You are an expert airline and flight routing specialist."),
                HumanMessage(content=prompt),
            ]
        )
        summary = response.content
    except Exception as exc:
        logger.exception("Flights agent LLM error: %s", exc)
        summary = f"Unable to generate flight summary due to LLM error: {exc}"

    outputs = dict(state.get("agent_outputs") or {})
    outputs["flights"] = {
        "summary": summary,
        "aviationstack_raw": aviation_data,
    }
    completed = list(state.get("completed_agents") or [])
    if "flights" not in completed:
        completed.append("flights")

    return {
        "agent_outputs": outputs,
        "completed_agents": completed,
    }
