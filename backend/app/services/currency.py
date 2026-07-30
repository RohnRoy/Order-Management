import logging
import time

import httpx

from app.config import settings

logger = logging.getLogger(__name__)

CACHE_TTL_SECONDS = 60 * 60
cached_rate: float | None = None
cached_at: float = 0.0

FALLBACK_RATE = 83.0


async def get_usd_to_inr_rate() -> float:
    global cached_rate, cached_at

    now = time.monotonic()
    if cached_rate is not None and now - cached_at < CACHE_TTL_SECONDS:
        return cached_rate

    url = f"{settings.EXCHANGE_RATE_API_URL}/{settings.EXCHANGE_RATE_API_KEY}/latest/USD"

    try:
        async with httpx.AsyncClient(timeout=5.0) as client:
            resp = await client.get(url)
            resp.raise_for_status()
            data = resp.json()

        if data.get("result") != "success":
            raise ValueError(data.get("error-type", "unknown error"))

        rate = data["conversion_rates"]["INR"]
        cached_rate = rate
        cached_at = now
        return rate
    except (httpx.HTTPError, KeyError, ValueError):
        logger.warning("exchange rate API call failed, falling back to last known rate")
        return cached_rate if cached_rate is not None else FALLBACK_RATE
