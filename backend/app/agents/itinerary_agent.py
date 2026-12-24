import logging
from langchain_core.messages import HumanMessage, SystemMessage
from app.agents.state import TravelState
from app.services.llm import get_groq_llm
from app.services.tavily_search import search_travel_info

logger = logging.getLogger(__name__)


async def itinerary_agent_node(state: TravelState) -> TravelState:
    """Specialized agent for day-by-day itinerary planning."""
    destination = state.get("destination") or "the destination"
    start_date = state.get("start_date") or "Day 1"
    end_date = state.get("end_date") or "End of trip"
    travelers = state.get("travelers", 1)
    budget = state.get("budget_usd")
    budget_inr = state.get("budget_inr")
    currency = state.get("preferred_currency") or "INR"
    language = state.get("preferred_language") or "en"
    preferences = ", ".join(state.get("preferences") or []) or "sightseeing, culture, food"
    flight_summary = (state.get("flight_research") or {}).get("summary", "")
    hotel_summary = (state.get("hotel_research") or {}).get("summary", "")

    query = f"top attractions and day by day itinerary in {destination} {preferences}"
    web_data = await search_travel_info(query, max_results=4)

    llm = get_groq_llm(temperature=0.4)
    prompt = (
        f"You are the Itinerary Planning Agent for TripMate AI.\n"
        f"Destination: {destination} | Travelers: {travelers}\n"
        f"Dates: {start_date} to {end_date}\n"
        f"Target Budget (USD): {budget if budget is not None else 'Flexible'}\n"
        f"Target Budget ({currency}): {budget_inr if budget_inr is not None else 'Flexible'}\n"
        f"Respond in language code: {language}\n"
        f"Preferences & Interests: {preferences}\n"
        f"User Request: {state.get('user_request', '')}\n\n"
        f"Flight Context: {flight_summary[:400] if flight_summary else 'Not yet specified'}\n"
        f"Accommodation Context: {hotel_summary[:500] if hotel_summary else 'Not yet specified'}\n"
        f"Tavily Web Research: {web_data}\n\n"
        "Create a realistic, well-paced day-by-day itinerary organized into Morning, Afternoon, and Evening "
        "for each day. Group nearby attractions together to minimize transit time, and include contextual "
        "recommendations tailored to the traveler's budget and interests."
    )

    llm_usage = dict(state.get("llm_usage") or {})
    try:
        response = await llm.ainvoke(
            [
                SystemMessage(content="You are an expert travel itinerary architect."),
                HumanMessage(content=prompt),
            ]
        )
        summary = response.content
        meta = getattr(response, "response_metadata", None) or {}
        tok = meta.get("token_usage") or getattr(response, "usage_metadata", None) or {}
        llm_usage["itinerary"] = {
            "model": meta.get("model_name", "groq"),
            "prompt_tokens": tok.get("prompt_tokens", tok.get("input_tokens", 0)),
            "completion_tokens": tok.get("completion_tokens", tok.get("output_tokens", 0)),
            "total_tokens": tok.get("total_tokens", 0),
        }
    except Exception as exc:
        logger.exception("Itinerary agent LLM error: %s", exc)
        summary = f"Unable to generate itinerary due to LLM error: {exc}"

    itinerary_plan = {
        "summary": summary,
        "destination": destination,
        "start_date": start_date,
        "end_date": end_date,
        "sources": [r.get("url") for r in web_data.get("results", []) if r.get("url")],
    }

    outputs = dict(state.get("agent_outputs") or {})
    outputs["itinerary"] = {"summary": summary, "sources": itinerary_plan["sources"]}
    completed = list(state.get("completed_agents") or [])
    if "itinerary" not in completed:
        completed.append("itinerary")

    return {
        "itinerary_plan": itinerary_plan,
        "llm_usage": llm_usage,
        "agent_outputs": outputs,
        "completed_agents": completed,
    }
