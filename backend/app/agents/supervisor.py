import logging
from langchain_core.messages import AIMessage, HumanMessage, SystemMessage
from app.agents.state import TripState
from app.services.llm import get_groq_llm

logger = logging.getLogger(__name__)

AGENT_ORDER = ["flights", "hotels", "itinerary", "budget", "recommendations"]


async def supervisor_node(state: TripState) -> TripState:
    """Coordinate specialized agents and synthesize the final travel plan."""
    completed = set(state.get("completed_agents") or [])

    for agent_name in AGENT_ORDER:
        if agent_name not in completed:
            return {"next_agent": agent_name}

    # All specialized agents have completed; synthesize final response.
    outputs = state.get("agent_outputs") or {}
    llm = get_groq_llm(temperature=0.3)

    sections = "\n\n".join(
        f"### {name.upper()} AGENT\n{(outputs.get(name) or {}).get('summary', 'No output')}"
        for name in AGENT_ORDER
    )

    prompt = (
        f"User Request: {state.get('user_request', '')}\n\n"
        f"Below are the findings from your specialized travel agents:\n\n{sections}\n\n"
        "Synthesize these into one cohesive, structured travel plan with clear headings for: "
        "1) Flight Research, 2) Hotel Research, 3) Daily Itinerary, 4) Budget Breakdown, and 5) Recommendations. "
        "Preserve key numbers, sources, and actionable tips. Handle any missing information clearly, "
        "and never invent flight availability, hotel availability, or confirmed prices."
    )

    try:
        response = await llm.ainvoke(
            [
                SystemMessage(content="You are TripMate AI, an intelligent travel planning coordinator."),
                HumanMessage(content=prompt),
            ]
        )
        final_text = response.content
    except Exception as exc:
        logger.exception("Supervisor synthesis LLM error: %s", exc)
        final_text = (
            "Here are the compiled results from the TripMate AI agents:\n\n" + sections
        )

    final_plan = {
        "flights": outputs.get("flights") or {},
        "hotels": outputs.get("hotels") or {},
        "itinerary": outputs.get("itinerary") or {},
        "budget": outputs.get("budget") or {},
        "recommendations": outputs.get("recommendations") or {},
        "summary": final_text,
    }

    return {
        "next_agent": "FINISH",
        "final_plan": final_plan,
        "final_response": final_text,
        "messages": [AIMessage(content=final_text)],
    }
