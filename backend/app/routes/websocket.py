from fastapi import APIRouter, WebSocket, WebSocketDisconnect
from jose import JWTError, jwt

from app.config import settings
from app.ws_manager import manager

router = APIRouter()


def _token_valid(token: str | None) -> bool:
    if not token:
        return False
    try:
        jwt.decode(token, settings.JWT_SECRET, algorithms=[settings.JWT_ALGORITHM])
        return True
    except JWTError:
        return False


@router.websocket("/ws")
async def orders_ws(ws: WebSocket, token: str | None = None):
    if not _token_valid(token):
        await ws.close(code=4401)
        return

    await manager.connect(ws)
    try:
        while True:
            # dashboard just listens, nothing to read - this only exists to notice disconnects
            await ws.receive_text()
    except WebSocketDisconnect:
        manager.disconnect(ws)
