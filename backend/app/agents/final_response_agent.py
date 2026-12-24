import logging
from typing import Any, Dict
from langchain_core.messages import AIMessage, HumanMessage, SystemMessage
from app.agents.state import TravelState
from app.services.llm import get_groq_llm

logger = logging.getLogger(__name__)


def _extract_usage(response: Any) -> Dict[str, Any]:
    meta = getattr(response, "response_metadata", None) or {}
    token_usage = meta.get("token_usage") or getattr(response, "usage_metadata", None) or {}
    return {
        "model": meta.get("model_name", "groq"),
        "prompt_tokens": token_usage.get("prompt_tokens", token_usage.get("input_tokens", 0)),
        "completion_tokens": token_usage.get("completion_tokens", token_usage.get("output_tokens", 0)),
        "total_tokens": token_usage.get("total_tokens", 0),
    }


async def final_response_agent_node(state: TravelState) -> TravelState:
    """Final Response Agent: synthesize all research and itinerary into a structured travel plan."""
    outputs = state.get("agent_outputs") or {}
    flight_research = state.get("flight_research") or outputs.get("flights") or {}
    hotel_research = state.get("hotel_research") or outputs.get("hotels") or {}
    itinerary_plan = state.get("itinerary_plan") or outputs.get("itinerary") or {}
    language = state.get("preferred_language") or "en"
    currency = state.get("preferred_currency") or "INR"

    llm = get_groq_llm(temperature=0.3)
    sections = (
        f"### FLIGHT RESEARCH\n{flight_research.get('summary', 'Unavailable')}\n\n"
        f"### HOTEL RESEARCH\n{hotel_research.get('summary', 'Unavailable')}\n\n"
        f"### DAILY ITINERARY\n{itinerary_plan.get('summary', 'Unavailable')}"
    )

    prompt = (
        f"User Request: {state.get('user_request', '')}\n"
        f"Origin: {state.get('origin') or 'Not specified'} | Destination: {state.get('destination') or 'Not specified'}\n"
        f"Dates: {state.get('start_date') or 'Flexible'} to {state.get('end_date') or 'Flexible'} | "
        f"Travelers: {state.get('travelers', 1)} | Budget (USD): {state.get('budget_usd') or 'Flexible'}\n\n"
        f"Respond in language code '{language}' and use '{currency}' as the primary display currency.\n\n"
        f"Below are the findings from the specialised agents:\n\n{sections}\n\n"
        "Synthesize these into one cohesive, structured travel plan with clear headings for: "
        "1) Travel Requirements Summary, 2) Flight Research, 3) Hotel Research, and 4) Daily Itinerary. "
        "Clearly identify any unavailable or missing research information, and never invent flight availability, "
        "hotel availability, or confirmed prices."
    )

    llm_usage = dict(state.get("llm_usage") or {})
    try:
        response = await llm.ainvoke(
            [
                SystemMessage(content="You are TripMate AI, the Final Response Agent."),
                HumanMessage(content=prompt),
            ]
        )
        final_text = response.content
        llm_usage["final_response"] = _extract_usage(response)
    except Exception as exc:
        logger.exception("Final Response Agent LLM error: %s", exc)
        final_text = "Here are the compiled results from the TripMate AI agents:\n\n" + sections

    completed = list(state.get("completed_agents") or [])
    if "final_response" not in completed:
        completed.append("final_response")

    final_plan = {
        "requirements": {
            "origin": state.get("origin"),
            "destination": state.get("destination"),
            "start_date": state.get("start_date"),
            "end_date": state.get("end_date"),
            "travelers": state.get("travelers", 1),
            "budget_usd": state.get("budget_usd"),
            "preferences": state.get("preferences") or [],
        },
        "flights": flight_research,
        "hotels": hotel_research,
        "itinerary": itinerary_plan,
        "summary": final_text,
    }

    return {
        "final_plan": final_plan,
        "final_response": final_text,
        "completed_agents": completed,
        "llm_usage": llm_usage,
        "messages": [AIMessage(content=final_text)],
    }
