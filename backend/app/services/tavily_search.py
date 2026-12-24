import asyncio
import logging
from typing import Any, Dict, List
from tavily import TavilyClient
from app.config import get_settings

logger = logging.getLogger(__name__)


async def search_travel_info(query: str, max_results: int = 5) -> Dict[str, Any]:
    """Search the web for travel research using Tavily API."""
    settings = get_settings()
    if not settings.tavily_api_key.strip():
        return {
            "source": "tavily",
            "results": [],
            "error": "TAVILY_API_KEY is not configured.",
        }

    def _run_search() -> Dict[str, Any]:
        client = TavilyClient(api_key=settings.tavily_api_key.strip())
        return client.search(query=query, max_results=max_results, search_depth="basic")

    try:
        response = await asyncio.to_thread(_run_search)
        raw_results: List[Dict[str, Any]] = response.get("results", [])
        results = [
            {
                "title": item.get("title", ""),
                "url": item.get("url", ""),
                "content": item.get("content", ""),
            }
            for item in raw_results
        ]
        return {"source": "tavily", "results": results, "error": None}
    except Exception as exc:
        logger.exception("Tavily search failed for query '%s': %s", query, exc)
        return {"source": "tavily", "results": [], "error": str(exc)}
