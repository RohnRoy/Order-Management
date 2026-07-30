"use client";

import { useCallback, useEffect, useState } from "react";
import { api } from "@/lib/api";
import { useAuth } from "@/hooks/useAuth";
import { useWebSocket } from "@/hooks/useWebSocket";
import { WS_URL } from "@/lib/constants";
import type { ApiSuccess, Order, OrderCreate, OrderUpdate, WsEvent } from "@/lib/types";

export function useOrders() {
  const { token } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const fetchOrders = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await api.get<ApiSuccess<Order[]>>("/orders");
      setOrders(res.data.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load orders");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const wsUrl = token ? `${WS_URL}?token=${token}` : null;
  const { lastMessage } = useWebSocket<WsEvent>(wsUrl);

  useEffect(() => {
    if (!lastMessage) return;

    if (lastMessage.event === "order_created") {
      setOrders((prev) =>
        prev.some((o) => o.id === lastMessage.order.id) ? prev : [lastMessage.order, ...prev]
      );
    } else if (lastMessage.event === "order_updated") {
      setOrders((prev) => prev.map((o) => (o.id === lastMessage.order.id ? lastMessage.order : o)));
    } else if (lastMessage.event === "order_deleted") {
      setOrders((prev) => prev.filter((o) => o.id !== lastMessage.order_id));
    }
  }, [lastMessage]);

  const createOrder = useCallback(async (data: OrderCreate) => {
    const res = await api.post<ApiSuccess<Order>>("/orders", data);
    setOrders((prev) =>
      prev.some((o) => o.id === res.data.data.id) ? prev : [res.data.data, ...prev]
    );
    setMessage(res.data.message);
  }, []);

  const updateOrderStatus = useCallback(async (orderId: number, data: OrderUpdate) => {
    const res = await api.patch<ApiSuccess<Order>>(`/orders/${orderId}`, data);
    setOrders((prev) => prev.map((o) => (o.id === orderId ? res.data.data : o)));
    setMessage(res.data.message);
  }, []);

  const deleteOrder = useCallback(async (orderId: number) => {
    const res = await api.delete<ApiSuccess<null>>(`/orders/${orderId}`);
    setOrders((prev) => prev.filter((o) => o.id !== orderId));
    setMessage(res.data.message);
  }, []);

  return {
    orders,
    isLoading,
    error,
    message,
    clearMessage: () => setMessage(null),
    fetchOrders,
    createOrder,
    updateOrderStatus,
    deleteOrder,
  };
}
