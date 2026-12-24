import logging
from langchain_core.messages import HumanMessage, SystemMessage
from app.agents.state import TravelState
from app.services.llm import get_groq_llm
from app.services.tavily_search import search_travel_info

logger = logging.getLogger(__name__)


async def hotels_agent_node(state: TravelState) -> TravelState:
    """Specialized agent for accommodation and hotel recommendations."""
    destination = state.get("destination") or "the destination"
    start_date = state.get("start_date") or "Flexible"
    end_date = state.get("end_date") or "Flexible"
    budget = state.get("budget_usd")
    budget_inr = state.get("budget_inr")
    currency = state.get("preferred_currency") or "INR"
    language = state.get("preferred_language") or "en"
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
        f"Target Budget ({currency}): {budget_inr if budget_inr is not None else 'Flexible'}\n"
        f"Respond in language code: {language}\n"
        f"Preferences: {preferences}\n"
        f"User Request: {state.get('user_request', '')}\n\n"
        f"Tavily Web Research: {web_data}\n\n"
        "Recommend 3-4 specific neighborhoods and hotel/accommodation tiers (budget, mid-range, boutique/luxury) "
        "with estimated nightly rates in Indian Rupees (INR, ₹) and why each fits the traveler. "
        "Clearly distinguish researched hotel details from estimated rates, and never invent confirmed availability."
    )

    llm_usage = dict(state.get("llm_usage") or {})
    try:
        response = await llm.ainvoke(
            [
                SystemMessage(content="You are an expert hospitality and accommodation specialist."),
                HumanMessage(content=prompt),
            ]
        )
        summary = response.content
        meta = getattr(response, "response_metadata", None) or {}
        tok = meta.get("token_usage") or getattr(response, "usage_metadata", None) or {}
        llm_usage["hotels"] = {
            "model": meta.get("model_name", "groq"),
            "prompt_tokens": tok.get("prompt_tokens", tok.get("input_tokens", 0)),
            "completion_tokens": tok.get("completion_tokens", tok.get("output_tokens", 0)),
            "total_tokens": tok.get("total_tokens", 0),
        }
    except Exception as exc:
        logger.exception("Hotels agent LLM error: %s", exc)
        summary = f"Unable to generate hotel recommendations due to LLM error: {exc}"

    results = web_data.get("results", [])
    sources = [r.get("url") for r in results if r.get("url")]
    hotel_research = {
        "summary": summary,
        "results": results,
        "sources": sources,
        "source": web_data.get("source", "tavily"),
        "error": web_data.get("error"),
    }

    outputs = dict(state.get("agent_outputs") or {})
    outputs["hotels"] = {
        "summary": summary,
        "sources": sources,
        "error": web_data.get("error"),
    }
    completed = list(state.get("completed_agents") or [])
    if "hotels" not in completed:
        completed.append("hotels")

    return {
        "hotel_research": hotel_research,
        "llm_usage": llm_usage,
        "agent_outputs": outputs,
        "completed_agents": completed,
    }
