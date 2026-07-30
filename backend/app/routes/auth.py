import logging

from fastapi import APIRouter, HTTPException, status

from app.auth import authenticate_admin, create_access_token
from app.schemas import Envelope, LoginRequest, Token

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/login", response_model=Envelope[Token])
async def login(payload: LoginRequest):
    if not authenticate_admin(payload.username, payload.password):
        logger.warning("failed login attempt for username %s", payload.username)
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="bad username or password")
    token = create_access_token(payload.username)
    return Envelope(message="Logged in.", data=Token(access_token=token))
