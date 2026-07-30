"use client";

import { useOrders } from "@/hooks/useOrders";
import { StatsGrid } from "@/components/StatsGrid";
import { Spinner } from "@/components/ui/Spinner";

export default function DashboardOverviewPage() {
  const { orders, isLoading, error } = useOrders();

  if (isLoading && orders.length === 0) {
    return (
      <div className="flex justify-center py-10">
        <Spinner />
      </div>
    );
  }

  if (error) {
    return <p className="text-sm text-red-600">{error}</p>;
  }

  return <StatsGrid orders={orders} />;
}
