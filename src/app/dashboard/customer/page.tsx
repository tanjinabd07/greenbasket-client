"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ShoppingBag, Clock, CircleCheck, CircleX } from "lucide-react";
import LoadError from "@/components/LoadError";
import { CardsSkeleton } from "@/components/Skeleton";
import OrderTable from "@/components/OrderTable";
import { api, errorText } from "@/lib/manager";
import type { Order } from "@/lib/customer";

type Overview = {
  stats: {
    totalOrders: number;
    pendingOrders: number;
    completedOrders: number;
    cancelledOrders: number;
  };
  recentOrders: Order[];
};

const cards = [
  { key: "totalOrders", label: "Total Orders", icon: ShoppingBag },
  { key: "pendingOrders", label: "Pending Orders", icon: Clock },
  { key: "completedOrders", label: "Completed Orders", icon: CircleCheck },
  { key: "cancelledOrders", label: "Cancelled Orders", icon: CircleX },
] as const;

export default function CustomerOverviewPage() {
  const [data, setData] = useState<Overview | null>(null);

  const [error, setError] = useState("");

  useEffect(() => {
    api<Overview>("/api/customer/overview")
      .then(setData)
      .catch((error) => setError(errorText(error)));
  }, []);

  if (error) return <LoadError message={error} />;

  if (!data) {
    return <CardsSkeleton count={4} className="sm:grid-cols-2 xl:grid-cols-4" height="h-32" />;
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">My Overview</h1>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map(({ key, label, icon: Icon }) => (
          <div
            key={key}
            className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm"
          >
            <Icon className="text-green-600" size={24} />
            <p className="mt-3 text-sm text-gray-500">{label}</p>
            <p className="text-3xl font-bold text-gray-900">
              {data.stats[key]}
            </p>
          </div>
        ))}
      </div>

      <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-bold text-gray-900">Recent Orders</h2>
          <Link
            href="/dashboard/customer/orders"
            className="text-sm font-semibold text-green-700"
          >
            View all
          </Link>
        </div>
        <OrderTable orders={data.recentOrders} />
      </section>
    </div>
  );
}
