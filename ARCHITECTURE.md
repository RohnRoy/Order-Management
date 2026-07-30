# Architecture notes

## Stack

- **Backend**: FastAPI + SQLAlchemy (async) + Alembic for migrations. Chosen because the spec
  asked for FastAPI specifically, and SQLAlchemy's async engine works the same way against
  sqlite (`aiosqlite`) or Postgres (`asyncpg`) without changing any application code.
- **Frontend**: Next.js (App Router) + Tailwind CSS. The dashboard is entirely client-rendered -
  every page that shows data is a client component that calls the backend with `axios`. There's
  no server-side data fetching, since all data is behind a login and there's no SEO need for a
  private admin tool.
- **Auth**: JWT bearer tokens, stored in `localStorage` on the frontend and sent as
  `Authorization: Bearer <token>` on every request. A single hardcoded admin user, matching the
  spec's "mock authentication is acceptable."

## API response shape

Every response (success or error) is wrapped in the same envelope (`{success, message, data}` or
`{success, message, error}`), so the frontend has one predictable shape to unwrap instead of
guessing per-endpoint. This is handled centrally by `app/exceptions.py` and an `Envelope` Pydantic
model, so individual routes don't have to think about it.

## Database

sqlite is the default so the project runs with zero setup. Postgres is fully supported (the
`asyncpg` driver is already a dependency, and the Alembic migration doesn't use any sqlite-only
syntax) - switching is just an env var change, documented in the README. The `orders` table has
indexes on `status` and `created_at` since those are the two columns the dashboard filters/sorts
by.

## WebSocket

The backend keeps a small in-memory list of connected websocket clients (`ws_manager.py`) and
broadcasts a JSON message any time an order is created, updated, or deleted. The frontend's
`useWebSocket` hook connects with the JWT as a query param (`/ws?token=...`), reconnects
automatically if the connection drops, and `useOrders` merges incoming messages straight into its
order list - so the dashboard and orders table update live without a page refresh, and without
needing a full state management library.

## Currency conversion

`services/currency.py` calls exchangerate-api.com's v6 endpoint (base currency USD, key required)
once, caches the rate for an hour, and converts every order's USD amount to INR at read time. If
the external call fails (timeout, API down, invalid key, quota reached) it falls back to the last
known rate, or a hardcoded default if it has never
succeeded - so a  third-party API can't take down order creation or listing.

## Logging

Plain `logging.basicConfig` at INFO level. The backend logs order create/update/delete and failed
login attempts (username only, never the password). No structured logging or external log
aggregation - this is a small internal tool, not something running at a scale that needs it.
