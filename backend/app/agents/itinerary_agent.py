import logging
from langchain_core.messages import HumanMessage, SystemMessage
from app.agents.state import TripState
from app.services.llm import get_groq_llm
from app.services.tavily_search import search_travel_info

logger = logging.getLogger(__name__)


async def itinerary_agent_node(state: TripState) -> TripState:
    """Specialized agent for day-by-day itinerary planning."""
    destination = state.get("destination") or "the destination"
    start_date = state.get("start_date") or "Day 1"
    end_date = state.get("end_date") or "End of trip"
    preferences = ", ".join(state.get("preferences") or []) or "sightseeing, culture, food"

    query = f"top attractions and day by day itinerary in {destination} {preferences}"
    web_data = await search_travel_info(query, max_results=4)

    llm = get_groq_llm(temperature=0.4)
    prompt = (
        f"You are the Itinerary Planning Agent for TripMate AI.\n"
        f"Destination: {destination}\n"
        f"Dates: {start_date} to {end_date}\n"
        f"Preferences: {preferences}\n"
        f"User Request: {state.get('user_request', '')}\n\n"
        f"Tavily Web Research: {web_data}\n\n"
        "Create a realistic, well-paced day-by-day itinerary (Morning, Afternoon, Evening) "
        "grouping nearby attractions together to minimize transit time."
    )

    try:
        response = await llm.ainvoke(
            [
                SystemMessage(content="You are an expert travel itinerary architect."),
                HumanMessage(content=prompt),
            ]
        )
        summary = response.content
    except Exception as exc:
        logger.exception("Itinerary agent LLM error: %s", exc)
        summary = f"Unable to generate itinerary due to LLM error: {exc}"

    outputs = dict(state.get("agent_outputs") or {})
    outputs["itinerary"] = {"summary": summary}
    completed = list(state.get("completed_agents") or [])
    if "itinerary" not in completed:
        completed.append("itinerary")

    return {
        "agent_outputs": outputs,
        "completed_agents": completed,
    }
