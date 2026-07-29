import time

import httpx

from app.config import settings

# open.er-api.com updates once a day, no point hammering it on every order fetch
_CACHE_TTL_SECONDS = 60 * 60
_cached_rate: float | None = None
_cached_at: float = 0.0


async def get_usd_to_inr_rate() -> float:
    global _cached_rate, _cached_at

    now = time.monotonic()
    if _cached_rate is not None and now - _cached_at < _CACHE_TTL_SECONDS:
        return _cached_rate

    async with httpx.AsyncClient(timeout=5.0) as client:
        resp = await client.get(settings.EXCHANGE_RATE_API_URL)
        resp.raise_for_status()
        data = resp.json()

    # base currency is INR (see EXCHANGE_RATE_API_URL), so rates["USD"] is USD per 1 INR -
    # invert it to get INR per 1 USD, which is what callers actually want
    usd_per_inr = data["rates"]["USD"]
    rate = 1 / usd_per_inr
    _cached_rate = rate
    _cached_at = now
    return rate
