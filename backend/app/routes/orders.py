from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.auth import get_current_user
from app.database import get_db
from app.schemas import Envelope, OrderCreate, OrderOut, OrderUpdate
from app.services import order_service

router = APIRouter(prefix="/orders", tags=["orders"], dependencies=[Depends(get_current_user)])


@router.get("", response_model=Envelope[list[OrderOut]])
async def list_orders(db: AsyncSession = Depends(get_db)):
    orders = await order_service.list_orders(db)
    return Envelope(message="Orders retrieved.", data=orders)


@router.get("/{order_id}", response_model=Envelope[OrderOut])
async def get_order(order_id: int, db: AsyncSession = Depends(get_db)):
    order = await order_service.get_order_detail(db, order_id)
    if order is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="order not found")
    return Envelope(message="Order retrieved.", data=order)


@router.post("", response_model=Envelope[OrderOut], status_code=status.HTTP_201_CREATED)
async def create_order(payload: OrderCreate, db: AsyncSession = Depends(get_db)):
    order = await order_service.create_order(db, payload)
    return Envelope(message="Order created.", data=order)


@router.patch("/{order_id}", response_model=Envelope[OrderOut])
async def update_order(order_id: int, payload: OrderUpdate, db: AsyncSession = Depends(get_db)):
    order = await order_service.get_order(db, order_id)
    if order is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="order not found")
    updated = await order_service.update_order_status(db, order, payload)
    return Envelope(message="Order updated.", data=updated)


@router.delete("/{order_id}", response_model=Envelope[None])
async def delete_order(order_id: int, db: AsyncSession = Depends(get_db)):
    order = await order_service.get_order(db, order_id)
    if order is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="order not found")
    await order_service.delete_order(db, order)
    return Envelope(message="Order deleted.", data=None)
