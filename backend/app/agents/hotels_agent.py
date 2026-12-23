import logging
from langchain_core.messages import HumanMessage, SystemMessage
from app.agents.state import TripState
from app.services.llm import get_groq_llm
from app.services.tavily_search import search_travel_info

logger = logging.getLogger(__name__)


async def hotels_agent_node(state: TripState) -> TripState:
    """Specialized agent for accommodation and hotel recommendations."""
    destination = state.get("destination") or "the destination"
    start_date = state.get("start_date") or "Flexible"
    end_date = state.get("end_date") or "Flexible"
    budget = state.get("budget_usd")
    preferences = ", ".join(state.get("preferences") or []) or "balanced comfort and location"
    travelers = state.get("travelers", 1)

    query = f"best hotels and neighborhoods to stay in {destination} {preferences}"
    web_data = await search_travel_info(query, max_results=4)

    llm = get_groq_llm(temperature=0.3)
    prompt = (
        f"You are the Hotels & Accommodation Specialist Agent for TripMate AI.\n"
        f"Destination: {destination} | Travelers: {travelers}\n"
        f"Check-in: {start_date} | Check-out: {end_date}\n"
        f"Total Budget: {budget if budget is not None else 'Flexible'}\n"
        f"Preferences: {preferences}\n"
        f"User Request: {state.get('user_request', '')}\n\n"
        f"Tavily Web Research: {web_data}\n\n"
        "Recommend 3-4 specific neighborhoods and hotel/accommodation tiers (budget, mid-range, boutique/luxury) "
        "with estimated nightly rates in Indian Rupees (INR, ₹) and why each fits the traveler."
    )

    try:
        response = await llm.ainvoke(
            [
                SystemMessage(content="You are an expert hospitality and accommodation specialist."),
                HumanMessage(content=prompt),
            ]
        )
        summary = response.content
    except Exception as exc:
        logger.exception("Hotels agent LLM error: %s", exc)
        summary = f"Unable to generate hotel recommendations due to LLM error: {exc}"

    outputs = dict(state.get("agent_outputs") or {})
    outputs["hotels"] = {"summary": summary}
    completed = list(state.get("completed_agents") or [])
    if "hotels" not in completed:
        completed.append("hotels")

    return {
        "agent_outputs": outputs,
        "completed_agents": completed,
    }
