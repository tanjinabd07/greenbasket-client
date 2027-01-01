"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Package,
  CircleCheck,
  TriangleAlert,
  PackageX,
  ShoppingCart,
  Clock,
  Truck,
  Banknote,
  RefreshCw,
} from "lucide-react";
import LoadError from "@/components/LoadError";
import { CardsSkeleton } from "@/components/Skeleton";
import { api, errorText } from "@/lib/manager";

const cards = [
  { key: "totalProducts", label: "Total Products", icon: Package },
  { key: "availableProducts", label: "Available Products", icon: CircleCheck },
  { key: "lowStockProducts", label: "Low Stock Products", icon: TriangleAlert },
  { key: "outOfStockProducts", label: "Out of Stock Products", icon: PackageX },
  { key: "totalOrders", label: "Total Orders", icon: ShoppingCart },
  { key: "pendingOrders", label: "Pending Orders", icon: Clock },
  { key: "completedOrders", label: "Completed Orders", icon: Truck },
  { key: "totalSales", label: "Total Sales", icon: Banknote },
];

export default function ManagerOverview() {
  const [stats, setStats] = useState<Record<string, number> | null>(null);

  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      const data = await api<{ stats: Record<string, number> }>(
        "/api/manager/overview",
      );
      setStats(data.stats);
      setError("");
    } catch (error) {
      setError(errorText(error));
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  if (error) return <LoadError message={error} onRetry={load} />;

  if (!stats) {
    return <CardsSkeleton count={8} className="sm:grid-cols-2 xl:grid-cols-4" height="h-32" />;
  }

  return (
    <section>
      <div className="mb-6 flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Store Overview</h1>
          <p className="mt-1 text-sm text-gray-500">
            Low stock means 10 or fewer items.
          </p>
        </div>
        <button
          onClick={load}
          className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-100"
        >
          <RefreshCw size={16} /> Refresh
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map(({ key, label, icon: Icon }) => (
          <div
            key={key}
            className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm"
          >
            <div className="flex items-start justify-between gap-3">
              <p className="text-sm text-gray-500">{label}</p>
              <span className="rounded-lg bg-green-50 p-2 text-green-600">
                <Icon size={20} />
              </span>
            </div>
            <p className="mt-3 text-2xl font-bold text-gray-900">
              {key === "totalSales"
                  ? `৳${stats[key].toLocaleString()}`
                  : stats[key]}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
