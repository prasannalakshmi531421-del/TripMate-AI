import logging
from langchain_core.messages import HumanMessage, SystemMessage
from app.agents.state import TripState
from app.services.llm import get_groq_llm
from app.services.tavily_search import search_travel_info

logger = logging.getLogger(__name__)


async def recommendations_agent_node(state: TripState) -> TripState:
    """Specialized agent for local recommendations, dining, safety, and hidden gems."""
    destination = state.get("destination") or "the destination"
    start_date = state.get("start_date") or "Flexible"
    end_date = state.get("end_date") or "Flexible"
    preferences = ", ".join(state.get("preferences") or []) or "local food, culture, hidden gems"
    language = state.get("preferred_language") or "en"

    query = f"local food hidden gems travel tips safety {destination} {preferences}"
    web_data = await search_travel_info(query, max_results=4)

    llm = get_groq_llm(temperature=0.5)
    prompt = (
        f"You are the Local Recommendations Agent for TripMate AI.\n"
        f"Destination: {destination}\n"
        f"Dates: {start_date} to {end_date}\n"
        f"Preferences: {preferences}\n"
        f"Respond in language code: {language}\n"
        f"User Request: {state.get('user_request', '')}\n\n"
        f"Tavily Web Research: {web_data}\n\n"
        "Provide curated recommendations for: must-try local dishes & restaurants, "
        "hidden gems/off-the-beaten-path experiences, local etiquette/safety tips, and packing advice."
    )

    try:
        response = await llm.ainvoke(
            [
                SystemMessage(content="You are an expert local travel concierge."),
                HumanMessage(content=prompt),
            ]
        )
        summary = response.content
    except Exception as exc:
        logger.exception("Recommendations agent LLM error: %s", exc)
        summary = f"Unable to generate recommendations due to LLM error: {exc}"

    outputs = dict(state.get("agent_outputs") or {})
    outputs["recommendations"] = {"summary": summary}
    completed = list(state.get("completed_agents") or [])
    if "recommendations" not in completed:
        completed.append("recommendations")

    return {
        "agent_outputs": outputs,
        "completed_agents": completed,
    }
