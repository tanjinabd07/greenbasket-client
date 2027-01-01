"use client";

import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import LoadError from "@/components/LoadError";
import { ListSkeleton } from "@/components/Skeleton";
import OrderTable from "@/components/OrderTable";
import { api, errorText } from "@/lib/manager";
import type { Order } from "@/lib/customer";

export default function MyOrdersPage() {
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [busyId, setBusyId] = useState("");
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      const data = await api<{ orders: Order[] }>("/api/customer/orders");
      setOrders(data.orders);
      setError("");
    } catch (error) {
      setError(errorText(error));
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const cancel = async (order: Order) => {
    if (!window.confirm(`Cancel order ${order.orderNumber}?`)) return;

    try {
      setBusyId(order._id);
      const data = await api<{ message: string }>(
        `/api/customer/orders/${order._id}/cancel`,
        "POST",
      );
      toast.success(data.message);
    } catch (error) {
      toast.error(errorText(error));
    } finally {
      await load();
      setBusyId("");
    }
  };

  if (error) {
    return (
      <LoadError message={error} onRetry={load} backHref="/dashboard/customer" backLabel="Go to Dashboard" />
    );
  }

  if (!orders) return <ListSkeleton />;

  return (
    <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
      <h1 className="mb-4 text-2xl font-bold text-gray-900">My Orders</h1>
      <OrderTable orders={orders} onCancel={cancel} busyId={busyId} />
    </section>
  );
}
