from typing import Any, Optional
from langgraph.graph import END, START, StateGraph
from app.agents.budget_agent import budget_agent_node
from app.agents.flights_agent import flights_agent_node
from app.agents.hotels_agent import hotels_agent_node
from app.agents.itinerary_agent import itinerary_agent_node
from app.agents.recommendations_agent import recommendations_agent_node
from app.agents.state import TripState
from app.agents.supervisor import supervisor_node


def _route_from_supervisor(state: TripState) -> str:
    next_agent = state.get("next_agent", "FINISH")
    if next_agent == "FINISH":
        return END
    return next_agent


def build_trip_graph(checkpointer: Optional[Any] = None):
    """Build and compile the TripMate AI LangGraph multi-agent workflow."""
    graph = StateGraph(TripState)

    graph.add_node("supervisor", supervisor_node)
    graph.add_node("flights", flights_agent_node)
    graph.add_node("hotels", hotels_agent_node)
    graph.add_node("itinerary", itinerary_agent_node)
    graph.add_node("budget", budget_agent_node)
    graph.add_node("recommendations", recommendations_agent_node)

    graph.add_edge(START, "supervisor")

    graph.add_conditional_edges(
        "supervisor",
        _route_from_supervisor,
        {
            "flights": "flights",
            "hotels": "hotels",
            "itinerary": "itinerary",
            "budget": "budget",
            "recommendations": "recommendations",
            END: END,
        },
    )

    for agent_name in ["flights", "hotels", "itinerary", "budget", "recommendations"]:
        graph.add_edge(agent_name, "supervisor")

    return graph.compile(checkpointer=checkpointer)
