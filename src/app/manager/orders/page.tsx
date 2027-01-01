"use client";

import { useCallback, useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";
import toast from "react-hot-toast";
import LoadError from "@/components/LoadError";
import { ListSkeleton } from "@/components/Skeleton";
import { api, errorText } from "@/lib/manager";

type Order = {
  _id: string;
  orderNumber: string;
  customerName: string;
  createdAt: string;
  totalAmount: number;
  paymentStatus: string;
  paymentMethod?: string;
  status: string;
  items: { name: string; quantity: number }[];
};

const STATUSES: Record<string, string> = {
  pending: "Pending",
  confirmed: "Confirmed",
  processing: "Processing",
  ready_for_delivery: "Ready for Delivery",
  out_for_delivery: "Out for Delivery",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

export default function ManageOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState("");
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      const data = await api<{ orders: Order[] }>("/api/manager/orders");
      setOrders(data.orders);
      setError("");
    } catch (error) {
      setError(errorText(error));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const changeStatus = async (order: Order, status: string) => {
    if (
      status === "cancelled" &&
      !window.confirm("Cancel this order? This cannot be undone.")
    ) {
      return;
    }

    try {
      setSavingId(order._id);
      await api(`/api/manager/orders/${order._id}/status`, "PATCH", { status });
      toast.success("Order status updated!");
      await load();
    } catch (error) {
      toast.error(errorText(error));
    } finally {
      setSavingId("");
    }
  };

  return (
    <section>
      <div className="mb-6 flex items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-gray-900">Manage Orders</h1>
        <button
          onClick={load}
          className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-100"
        >
          <RefreshCw size={16} /> Refresh
        </button>
      </div>

      <div className="overflow-x-auto rounded-xl border border-gray-100 bg-white shadow-sm">
        {loading ? (
          <ListSkeleton />
        ) : error ? (
          <LoadError message={error} onRetry={load} backHref="/manager" backLabel="Go to Dashboard" />
        ) : orders.length === 0 ? (
          <p className="p-10 text-center text-gray-500">No orders yet.</p>
        ) : (
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="bg-gray-50 text-gray-600">
              <tr>
                {[
                  "Order Number",
                  "Customer",
                  "Order Date",
                  "Total",
                  "Payment",
                  "Order Status",
                ].map((heading) => (
                  <th key={heading} className="px-4 py-3 font-semibold">
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {orders.map((order) => (
                <tr key={order._id}>
                  <td className="px-4 py-4">
                    <p className="font-semibold text-gray-900">
                      {order.orderNumber}
                    </p>
                    <p className="text-xs text-gray-500">
                      {order.items
                        .map((i) => `${i.name} × ${i.quantity}`)
                        .join(", ")}
                    </p>
                  </td>
                  <td className="px-4 py-4">{order.customerName}</td>
                  <td className="px-4 py-4">
                    {new Date(order.createdAt).toLocaleDateString("en-GB")}
                  </td>
                  <td className="px-4 py-4 font-semibold">
                    ৳{order.totalAmount.toFixed(2)}
                  </td>
                  <td className="px-4 py-4">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                        order.paymentStatus === "paid"
                          ? "bg-green-100 text-green-700"
                          : order.paymentStatus === "failed"
                            ? "bg-red-100 text-red-700"
                            : "bg-yellow-100 text-yellow-700"
                      }`}
                    >
                      {order.paymentStatus}
                      {order.paymentMethod === "cod" && " (COD)"}
                    </span>
                  </td>
                  <td className="px-4 py-4">
                    <select
                      value={order.status}
                      disabled={
                        savingId === order._id ||
                        order.status === "cancelled" ||
                        order.status === "delivered"
                      }
                      onChange={(e) => changeStatus(order, e.target.value)}
                      className="rounded-lg border border-gray-200 bg-white px-3 py-2 outline-none focus:border-green-500 disabled:bg-gray-100"
                    >
                      {Object.entries(STATUSES).map(([value, label]) => (
                        <option key={value} value={value}>
                          {label}
                        </option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </section>
  );
}
