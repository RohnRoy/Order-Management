from datetime import datetime
from decimal import Decimal
from typing import Generic, TypeVar

from pydantic import BaseModel, ConfigDict

DataT = TypeVar("DataT")


class Envelope(BaseModel, Generic[DataT]):
    """Standard success wrapper - every 2xx response goes out shaped like this."""

    success: bool = True
    message: str
    data: DataT


class OrderCreate(BaseModel):
    customer_name: str
    amount: Decimal


class OrderUpdate(BaseModel):
    status: str


class OrderOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    customer_name: str
    amount: Decimal
    amount_inr: Decimal | None = None
    status: str
    created_at: datetime


class LoginRequest(BaseModel):
    username: str
    password: str


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
