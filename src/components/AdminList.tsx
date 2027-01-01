"use client";

import { useCallback, useEffect, useState } from "react";
import LoadError from "@/components/LoadError";
import { ListSkeleton } from "@/components/Skeleton";
import { api, errorText } from "@/lib/manager";

type Row = Record<string, string | number | undefined>;

const date = (v: Row[string]) =>
  v ? new Date(v).toLocaleDateString("en-GB") : "—";

const views = {
  customers: [
    ["Name", (r: Row) => r.name],
    ["Email", (r: Row) => r.email],
    ["Phone", (r: Row) => r.phone || "—"],
    ["Joined", (r: Row) => date(r.createdAt)],
  ],
  products: [
    ["Product", (r: Row) => r.name],
    ["Store", (r: Row) => r.storeName || "—"],
    ["Category", (r: Row) => r.category],
    ["Price", (r: Row) => `৳${r.price}`],
    ["Stock", (r: Row) => r.stock],
  ],
  orders: [
    ["Order", (r: Row) => r.orderNumber],
    ["Date", (r: Row) => date(r.createdAt)],
    ["Total", (r: Row) => `৳${r.totalAmount}`],
    ["Method", (r: Row) => (r.paymentMethod === "cod" ? "COD" : "Card")],
    ["Payment", (r: Row) => r.paymentStatus],
    ["Status", (r: Row) => r.orderStatus],
  ],
} as const;

export default function AdminList({ type }: { type: keyof typeof views }) {
  const [rows, setRows] = useState<Row[] | null>(null);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      setError("");
      const data = await api<{ items: Row[] }>(`/api/admin/${type}`);
      setRows(data.items);
    } catch (err) {
      setError(errorText(err));
    }
  }, [type]);

  useEffect(() => {
    void load();
  }, [load]);

  if (error) return <LoadError message={error} onRetry={load} />;
  if (!rows) return <ListSkeleton />;

  return (
    <section className="overflow-x-auto rounded-xl border border-gray-100 bg-white shadow-sm">
      {rows.length === 0 ? (
        <p className="p-10 text-center text-gray-500">No {type} found.</p>
      ) : (
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="bg-gray-50 text-gray-600">
            <tr>
              {views[type].map(([label]) => (
                <th key={label} className="px-4 py-3">{label}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {rows.map((row) => (
              <tr key={String(row._id)}>
                {views[type].map(([label, value]) => (
                  <td key={label} className="px-4 py-3">{value(row)}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}
