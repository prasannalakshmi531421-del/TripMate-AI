import logging
from datetime import datetime, timezone
from typing import Any, Dict
import httpx

logger = logging.getLogger(__name__)

# Last-known fallback rates relative to USD (clearly labelled when live API is unavailable)
FALLBACK_RATES_FROM_USD: Dict[str, float] = {
    "USD": 1.0,
    "INR": 84.50,
    "EUR": 0.92,
    "GBP": 0.79,
    "JPY": 154.0,
}


async def get_exchange_rate(from_currency: str = "USD", to_currency: str = "INR") -> Dict[str, Any]:
    """Fetch live exchange rate from open.er-api.com, with clearly labelled fallback."""
    src = from_currency.upper().strip()
    dst = to_currency.upper().strip()

    if src == dst:
        return {
            "from_currency": src,
            "to_currency": dst,
            "rate": 1.0,
            "date": datetime.now(timezone.utc).strftime("%Y-%m-%d"),
            "is_live": True,
            "source": "identity",
        }

    try:
        async with httpx.AsyncClient(timeout=8.0) as client:
            resp = await client.get(f"https://open.er-api.com/v6/latest/{src}")
            resp.raise_for_status()
            data = resp.json()
            rates = data.get("rates") or {}
            if dst in rates:
                return {
                    "from_currency": src,
                    "to_currency": dst,
                    "rate": float(rates[dst]),
                    "date": data.get("time_last_update_utc", "")[:16] or datetime.now(timezone.utc).strftime("%Y-%m-%d"),
                    "is_live": True,
                    "source": "open.er-api.com",
                }
    except Exception as exc:
        logger.warning("Live exchange rate lookup failed (%s -> %s): %s", src, dst, exc)

    # Fallback using last-known USD cross-rate
    if src in FALLBACK_RATES_FROM_USD and dst in FALLBACK_RATES_FROM_USD:
        rate = FALLBACK_RATES_FROM_USD[dst] / FALLBACK_RATES_FROM_USD[src]
        return {
            "from_currency": src,
            "to_currency": dst,
            "rate": round(rate, 4),
            "date": "2026-12-22 (last-known fallback)",
            "is_live": False,
            "source": "last-known-fallback",
        }

    return {
        "from_currency": src,
        "to_currency": dst,
        "rate": None,
        "date": None,
        "is_live": False,
        "source": "unavailable",
    }
