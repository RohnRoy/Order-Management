from decimal import Decimal

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models import Order
from app.schemas import OrderCreate, OrderOut, OrderUpdate
from app.services.currency import get_usd_to_inr_rate
from app.ws_manager import manager


async def _to_out(order: Order, rate: float) -> OrderOut:
    # order.amount is a Decimal (Numeric column), rate comes back as a float from the API -
    # can't multiply those directly, so cast the rate through str() to keep it exact
    amount_inr = order.amount * Decimal(str(rate))
    return OrderOut(
        id=order.id,
        customer_name=order.customer_name,
        amount=order.amount,
        amount_inr=amount_inr.quantize(Decimal("0.01")),
        status=order.status,
        created_at=order.created_at,
    )


async def list_orders(db: AsyncSession) -> list[OrderOut]:
    rate = await get_usd_to_inr_rate()
    result = await db.execute(select(Order).order_by(Order.created_at.desc()))
    orders = result.scalars().all()
    return [await _to_out(o, rate) for o in orders]


async def get_order(db: AsyncSession, order_id: int) -> Order | None:
    return await db.get(Order, order_id)


async def create_order(db: AsyncSession, data: OrderCreate) -> OrderOut:
    order = Order(customer_name=data.customer_name, amount=data.amount)
    db.add(order)
    await db.commit()
    await db.refresh(order)

    rate = await get_usd_to_inr_rate()
    out = await _to_out(order, rate)
    await manager.broadcast({"event": "order_created", "order": out.model_dump(mode="json")})
    return out


async def update_order_status(db: AsyncSession, order: Order, data: OrderUpdate) -> OrderOut:
    order.status = data.status
    await db.commit()
    await db.refresh(order)

    rate = await get_usd_to_inr_rate()
    out = await _to_out(order, rate)
    await manager.broadcast({"event": "order_updated", "order": out.model_dump(mode="json")})
    return out


async def delete_order(db: AsyncSession, order: Order) -> None:
    order_id = order.id
    await db.delete(order)
    await db.commit()
    await manager.broadcast({"event": "order_deleted", "order_id": order_id})
