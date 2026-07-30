"use client";

import { useState } from "react";
import { useOrders } from "@/hooks/useOrders";
import { OrderForm } from "@/components/OrderForm";
import { OrderTable } from "@/components/OrderTable";
import { Input } from "@/components/ui/Input";
import { Toast } from "@/components/ui/Toast";
import { STATUS_OPTIONS } from "@/lib/constants";

export default function OrdersPage() {
  const { orders, isLoading, error, message, clearMessage, createOrder, updateOrderStatus, deleteOrder } =
    useOrders();
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const filteredOrders = orders.filter((order) => {
    const matchesSearch = order.customer_name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === "All" || order.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="flex flex-col gap-6">
      <OrderForm onSubmit={createOrder} />
      <div className="flex flex-col gap-4 sm:flex-row">
        <Input
          placeholder="Search by customer name"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="sm:max-w-xs"
        />
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900"
        >
          <option value="All">All statuses</option>
          {STATUS_OPTIONS.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>
      </div>
      {error && <p className="text-sm text-red-600">{error}</p>}
      <OrderTable
        orders={filteredOrders}
        isLoading={isLoading}
        onUpdateStatus={(orderId, status) => updateOrderStatus(orderId, { status })}
        onDelete={deleteOrder}
      />
      {message && <Toast message={message} onDismiss={clearMessage} />}
    </div>
  );
}
