import { Card } from "@/components/ui/Card";
import { STATUS_OPTIONS } from "@/lib/constants";
import type { Order } from "@/lib/types";

function formatInr(value: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value);
}

export function StatsGrid({ orders }: { orders: Order[] }) {
  const totalOrders = orders.length;
  const totalRevenueInr = orders.reduce((sum, o) => sum + Number(o.amount_inr ?? 0), 0);
  const countsByStatus = STATUS_OPTIONS.map((status) => ({
    status,
    count: orders.filter((o) => o.status === status).length,
  }));

  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
      <Card>
        <p className="text-sm text-gray-500">Total Orders</p>
        <p className="mt-1 text-2xl font-semibold text-gray-900">{totalOrders}</p>
      </Card>
      <Card>
        <p className="text-sm text-gray-500">Total Revenue</p>
        <p className="mt-1 text-2xl font-semibold text-gray-900">{formatInr(totalRevenueInr)}</p>
      </Card>
      {countsByStatus.map(({ status, count }) => (
        <Card key={status}>
          <p className="text-sm text-gray-500">{status}</p>
          <p className="mt-1 text-2xl font-semibold text-gray-900">{count}</p>
        </Card>
      ))}
    </div>
  );
}
