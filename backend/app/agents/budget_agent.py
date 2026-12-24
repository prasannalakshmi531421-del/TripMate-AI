import logging
from langchain_core.messages import HumanMessage, SystemMessage
from app.agents.state import TripState
from app.services.llm import get_groq_llm

logger = logging.getLogger(__name__)


async def budget_agent_node(state: TripState) -> TripState:
    """Specialized agent for trip budget estimation and cost breakdown."""
    destination = state.get("destination") or "the destination"
    travelers = state.get("travelers", 1)
    budget = state.get("budget_usd")
    budget_inr = state.get("budget_inr")
    currency = state.get("preferred_currency") or "INR"
    language = state.get("preferred_language") or "en"
    agent_outputs = state.get("agent_outputs") or {}
    flights_summary = (agent_outputs.get("flights") or {}).get("summary", "Not available")
    hotels_summary = (agent_outputs.get("hotels") or {}).get("summary", "Not available")

    llm = get_groq_llm(temperature=0.2)
    prompt = (
        f"You are the Budget Estimation Agent for TripMate AI.\n"
        f"Destination: {destination} | Travelers: {travelers}\n"
        f"Target Budget (USD): {budget if budget is not None else 'Not specified'}\n"
        f"Target Budget ({currency}): {budget_inr if budget_inr is not None else 'Not specified'}\n"
        f"Respond in language code: {language}\n"
        f"Dates: {state.get('start_date') or 'Flexible'} to {state.get('end_date') or 'Flexible'}\n\n"
        f"Flights Context:\n{flights_summary[:1000]}\n\n"
        f"Hotels Context:\n{hotels_summary[:1000]}\n\n"
        "Provide a clear, itemized cost estimate in Indian Rupees (INR, ₹) using Indian numbering "
        "(e.g., ₹12,500, ₹1,25,000) covering: Flights, Accommodation, "
        "Food & Dining, Local Transport, Activities/Tickets, and Miscellaneous/Buffer. "
        "Calculate the estimated total budget, compare it against the user's target budget if provided, "
        "and clearly distinguish any retrieved prices from estimated expenses."
    )

    try:
        response = await llm.ainvoke(
            [
                SystemMessage(content="You are an expert travel finance and budget analyst."),
                HumanMessage(content=prompt),
            ]
        )
        summary = response.content
    except Exception as exc:
        logger.exception("Budget agent LLM error: %s", exc)
        summary = f"Unable to generate budget estimate due to LLM error: {exc}"

    budget_estimate = {
        "summary": summary,
        "target_budget_usd": budget,
        "travelers": travelers,
        "currency": "INR",
    }

    outputs = dict(agent_outputs)
    outputs["budget"] = {"summary": summary, "target_budget_usd": budget}
    completed = list(state.get("completed_agents") or [])
    if "budget" not in completed:
        completed.append("budget")

    return {
        "budget_estimate": budget_estimate,
        "agent_outputs": outputs,
        "completed_agents": completed,
    }
