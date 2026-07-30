# Order Dashboard

Small internal tool for tracking orders, with live updates over websockets and
INR conversion pulled from a public exchange rate API.

## Overview

This is a small full-stack order management dashboard: a FastAPI backend handling auth, order
CRUD, and real-time broadcasts, and a Next.js frontend for logging in and managing orders. An
admin logs in, sees order stats and a searchable/filterable order list, creates and updates
orders, and every change (create, status update, delete) pushes out over a websocket so anything
open elsewhere updates live without a refresh. Order amounts are entered in USD and converted to
INR on the fly using a live exchange rate.

## Running it locally


```
cd backend
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
alembic upgrade head
uvicorn app.main:app --reload
```

API comes up on `http://localhost:8000`, docs at `/docs`. Default login is
`admin` / `admin123` .

## Running the frontend

```
cd frontend
npm install
cp .env.example .env.local
npm run dev
```

Comes up on `http://localhost:3000` (matches the backend's CORS allow-list). Log in with the
same admin credentials as above.

## Environment variables

Backend (`backend/.env`, copy from `backend/.env.example`):

| Variable | Description |
|---|---|
| `DATABASE_URL` | SQLAlchemy async connection string. Defaults to local sqlite; must be Postgres when deployed (see `DEPLOYMENT.md`). |
| `JWT_SECRET` | Secret used to sign login tokens. Change this for anything real. |
| `JWT_ALGORITHM` | JWT signing algorithm, defaults to `HS256`. |
| `JWT_EXPIRY_MINUTES` | How long a login token stays valid. |
| `EXCHANGE_RATE_API_URL` | Base URL for exchangerate-api.com's v6 endpoint, used to convert order amounts to INR. |
| `EXCHANGE_RATE_API_KEY` | Your exchangerate-api.com API key. Get a free one at exchangerate-api.com. |
| `ADMIN_USERNAME` | Username for the single hardcoded admin login. |
| `ADMIN_PASSWORD_HASH` | Bcrypt hash of the admin password. |
| `FRONTEND_URL` | Deployed frontend URL to add to CORS, e.g. your Vercel URL. Leave unset locally. |

Frontend (`frontend/.env.local`, copy from `frontend/.env.example`):

| Variable | Description |
|---|---|
| `NEXT_PUBLIC_API_BASE_URL` | Backend base URL, e.g. `http://localhost:8000`. |
| `NEXT_PUBLIC_WS_URL` | Backend websocket URL, e.g. `ws://localhost:8000/ws`. |

## Using Postgres instead of sqlite

sqlite is the zero-setup default for local dev. To use Postgres instead:

1. Install Postgres locally and create a database, e.g. `createdb orders`.
2. Set `DATABASE_URL=postgresql+asyncpg://<user>:<password>@localhost/orders` in `backend/.env`.
3. Run `alembic upgrade head` again to create the schema in the new database.

No code changes needed - `asyncpg` is already a dependency and the models/migrations aren't
sqlite-specific. This is required (not optional) when deploying - see `DEPLOYMENT.md`.

## API response shape

Every response is wrapped the same way.

Success:
```json
{ "success": true, "message": "Orders retrieved.", "data": [...] }
```

Error:
```json
{ "success": false, "message": "Not authenticated", "error": { "code": "UNAUTHORIZED", "description": "Not authenticated" } }
```

## Layout

- `backend/app` - FastAPI app (routes, services, models)
- `backend/alembic` - db migrations
- `frontend/src` - Next.js dashboard UI (`lib` config/types, `context` + `hooks` for auth/data/websocket,
  `components` for UI, `app` for pages)

See `ARCHITECTURE.md` for the reasoning behind these choices and `DEPLOYMENT.md` for deploying
the backend to Render and the frontend to Vercel.

## References

I leaned on outside references for the
React/Next.js side:

- [Test React 2025](https://www.scribd.com/document/889604418/Test-React-2025)
- [rostaklein/mayoor](https://github.com/rostaklein/mayoor) on GitHub
- [Next.js App Router documentation](https://nextjs.org/docs/app) and [react.dev](https://react.dev)
  for routing, layouts, server/client component boundaries, Context for auth state, and custom
  hooks for data fetching
- [exchangerate-api.com's Standard Requests docs](https://www.exchangerate-api.com/docs/standard-requests)
  for the currency conversion integration
