"use client";

import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Spinner } from "@/components/ui/Spinner";
import { STATUS_OPTIONS } from "@/lib/constants";
import type { Order } from "@/lib/types";

interface OrderTableProps {
  orders: Order[];
  isLoading: boolean;
  onUpdateStatus: (orderId: number, status: string) => void;
  onDelete: (orderId: number) => void;
}

export function OrderTable({ orders, isLoading, onUpdateStatus, onDelete }: OrderTableProps) {
  if (isLoading && orders.length === 0) {
    return (
      <div className="flex justify-center py-10">
        <Spinner />
      </div>
    );
  }

  if (orders.length === 0) {
    return <p className="py-10 text-center text-sm text-gray-500">No orders yet.</p>;
  }

  return (
    <div className="overflow-x-auto rounded-lg border border-gray-200">
      <table className="min-w-full divide-y divide-gray-200 text-sm">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-4 py-2 text-left font-medium text-gray-500">ID</th>
            <th className="px-4 py-2 text-left font-medium text-gray-500">Customer</th>
            <th className="px-4 py-2 text-left font-medium text-gray-500">Amount (USD)</th>
            <th className="px-4 py-2 text-left font-medium text-gray-500">Amount (INR)</th>
            <th className="px-4 py-2 text-left font-medium text-gray-500">Status</th>
            <th className="px-4 py-2 text-left font-medium text-gray-500">Created</th>
            <th className="px-4 py-2 text-left font-medium text-gray-500">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100 bg-white">
          {orders.map((order) => (
            <tr key={order.id}>
              <td className="px-4 py-2 text-gray-900">{order.id}</td>
              <td className="px-4 py-2 text-gray-900">{order.customer_name}</td>
              <td className="px-4 py-2 text-gray-900">${order.amount}</td>
              <td className="px-4 py-2 text-gray-900">
                {order.amount_inr ? `₹${order.amount_inr}` : "-"}
              </td>
              <td className="px-4 py-2">
                <div className="flex items-center gap-2">
                  <Badge status={order.status} />
                  <select
                    aria-label={`Update status for order ${order.id}`}
                    value={order.status}
                    onChange={(e) => onUpdateStatus(order.id, e.target.value)}
                    className="rounded-md border border-gray-300 bg-white px-2 py-1 text-xs text-gray-900"
                  >
                    {STATUS_OPTIONS.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                </div>
              </td>
              <td className="px-4 py-2 text-gray-500">
                {new Date(order.created_at).toLocaleString()}
              </td>
              <td className="px-4 py-2">
                <Button variant="danger" onClick={() => onDelete(order.id)}>
                  Delete
                </Button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
