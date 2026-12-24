from typing import Any, Optional
from langgraph.graph import END, START, StateGraph
from app.agents.final_response_agent import final_response_agent_node
from app.agents.flights_agent import flights_agent_node
from app.agents.hotels_agent import hotels_agent_node
from app.agents.itinerary_agent import itinerary_agent_node
from app.agents.budget_agent import budget_agent_node
from app.agents.recommendations_agent import recommendations_agent_node
from app.agents.state import TravelState


def build_trip_graph(checkpointer: Optional[Any] = None):
    """Build and compile the TripMate AI LangGraph workflow."""
    graph = StateGraph(TravelState)

    graph.add_node("flights", flights_agent_node)
    graph.add_node("hotels", hotels_agent_node)
    graph.add_node("itinerary", itinerary_agent_node)
    graph.add_node("budget", budget_agent_node)
    graph.add_node("recommendations", recommendations_agent_node)
    graph.add_node("final_response", final_response_agent_node)

    graph.add_edge(START, "flights")
    graph.add_edge("flights", "hotels")
    graph.add_edge("hotels", "itinerary")
    graph.add_edge("itinerary", "budget")
    graph.add_edge("budget", "recommendations")
    graph.add_edge("recommendations", "final_response")
    graph.add_edge("final_response", END)

    return graph.compile(checkpointer=checkpointer)
