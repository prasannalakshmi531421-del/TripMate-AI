import logging
from typing import Any, Dict, List, Optional
import httpx
from app.config import get_settings

logger = logging.getLogger(__name__)


async def search_flights(
    origin_iata: Optional[str] = None,
    destination_iata: Optional[str] = None,
    limit: int = 5,
) -> Dict[str, Any]:
    """Query AviationStack API for live/scheduled flight information.

    Returns a structured dict with `flights` list and optional `error` message.
    """
    settings = get_settings()
    if not settings.aviationstack_api_key.strip():
        return {
            "source": "aviationstack",
            "flights": [],
            "error": "AVIATIONSTACK_API_KEY is not configured.",
        }

    params: Dict[str, Any] = {
        "access_key": settings.aviationstack_api_key.strip(),
        "limit": limit,
    }
    if origin_iata and len(origin_iata.strip()) == 3:
        params["dep_iata"] = origin_iata.strip().upper()
    if destination_iata and len(destination_iata.strip()) == 3:
        params["arr_iata"] = destination_iata.strip().upper()

    url = f"{settings.aviationstack_base_url.rstrip('/')}/flights"
    try:
        async with httpx.AsyncClient(timeout=15.0) as client:
            response = await client.get(url, params=params)
            response.raise_for_status()
            payload = response.json()

        if "error" in payload:
            err_msg = payload["error"].get("message", "Unknown AviationStack error")
            logger.warning("AviationStack API error: %s", err_msg)
            return {"source": "aviationstack", "flights": [], "error": err_msg}

        raw_flights: List[Dict[str, Any]] = payload.get("data", [])
        flights = []
        for item in raw_flights[:limit]:
            dep = item.get("departure") or {}
            arr = item.get("arrival") or {}
            airline = item.get("airline") or {}
            flight_info = item.get("flight") or {}
            flights.append(
                {
                    "airline": airline.get("name") or "Unknown Airline",
                    "flight_number": flight_info.get("iata") or flight_info.get("number") or "N/A",
                    "status": item.get("flight_status") or "scheduled",
                    "departure_airport": dep.get("airport"),
                    "departure_iata": dep.get("iata"),
                    "departure_scheduled": dep.get("scheduled"),
                    "arrival_airport": arr.get("airport"),
                    "arrival_iata": arr.get("iata"),
                    "arrival_scheduled": arr.get("scheduled"),
                }
            )
        return {"source": "aviationstack", "flights": flights, "error": None}
    except httpx.HTTPError as exc:
        logger.exception("HTTP error while querying AviationStack: %s", exc)
        return {"source": "aviationstack", "flights": [], "error": str(exc)}
    except Exception as exc:
        logger.exception("Unexpected error while querying AviationStack: %s", exc)
        return {"source": "aviationstack", "flights": [], "error": str(exc)}
