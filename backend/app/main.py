from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.database import engine
from app.exceptions import register_exception_handlers
from app.routes import auth, orders, websocket
from app.schemas import Envelope


@asynccontextmanager
async def lifespan(app: FastAPI):
    yield
    await engine.dispose()


app = FastAPI(title="Order Dashboard API", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

register_exception_handlers(app)

app.include_router(auth.router)
app.include_router(orders.router)
app.include_router(websocket.router)


@app.get("/health", response_model=Envelope[dict])
async def health():
    return Envelope(message="Service healthy.", data={"status": "ok"})
