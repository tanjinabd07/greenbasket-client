"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { ArrowLeft, Store } from "lucide-react";
import LoadError from "@/components/LoadError";
import { CardsSkeleton } from "@/components/Skeleton";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

type Product = {
  _id: string;
  name: string;
  image: string;
  price: number;
  discount?: number;
  unit?: string;
  stock: number;
};

type StoreInfo = {
  id: string;
  name: string;
  address: string;
  products: Product[];
};

function Stores() {
  const id = useSearchParams().get("id");
  const router = useRouter();
  const { user, loading } = useAuth();
  const [stores, setStores] = useState<StoreInfo[] | null>(null);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      setError("");
      const res = await fetch(`${API_URL}/api/stores`);
      if (!res.ok) throw new Error("Failed to load stores.");
      setStores((await res.json()).stores);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  // session check শেষ হওয়ার পরই redirect, যাতে reload করলে logout না দেখায়
  useEffect(() => {
    if (!loading && !user) router.replace("/login");
  }, [loading, user, router]);

  if (loading || !user) return <CardsSkeleton count={6} height="h-40" />;

  if (error) return <LoadError message={error} onRetry={load} />;
  if (!stores) return <CardsSkeleton count={6} height="h-40" />;

  const selected = stores.find((s) => s.id === id);

  if (id && !selected) {
    return (
      <div className="py-16 text-center">
        <p className="text-gray-600">Store not found.</p>
        <Link href="/stores" className="mt-3 inline-block font-semibold text-green-700">
          View all stores
        </Link>
      </div>
    );
  }

  if (selected) {
    return (
      <>
        <Link href="/stores" className="inline-flex items-center gap-2 text-sm font-semibold text-green-700">
          <ArrowLeft size={16} /> All Stores
        </Link>
        <h1 className="mb-6 mt-3 text-3xl font-bold text-gray-900">{selected.name}</h1>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
          {selected.products.map((p) => (
            <Link
              key={p._id}
              href={`/shop/${p._id}`}
              className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm hover:border-green-300"
            >
              <img src={p.image} alt={p.name} className="h-36 w-full rounded-lg object-cover" />
              <p className="mt-3 font-semibold text-gray-900">{p.name}</p>
              <p className="text-sm font-bold text-green-700">
                ৳{((p.price * (100 - (p.discount || 0))) / 100).toFixed(2)}
                {p.unit ? ` / ${p.unit}` : ""}
              </p>
              {p.stock <= 0 && <p className="text-xs text-red-500">Out of stock</p>}
            </Link>
          ))}
        </div>
      </>
    );
  }

  return (
    <>
      <h1 className="mb-6 text-3xl font-bold text-gray-900">Grocery Stores</h1>
      {stores.length === 0 ? (
        <p className="py-16 text-center text-gray-500">No stores available yet.</p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {stores.map((s) => (
            <Link
              key={s.id}
              href={`/stores?id=${s.id}`}
              className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm hover:border-green-300"
            >
              <Store className="text-green-600" size={32} />
              <h2 className="mt-3 text-lg font-bold text-gray-900">{s.name}</h2>
              {s.address && <p className="text-sm text-gray-500">{s.address}</p>}
              <p className="mt-2 text-sm font-semibold text-green-700">
                {s.products.length} products →
              </p>
            </Link>
          ))}
        </div>
      )}
    </>
  );
}

export default function StoresPage() {
  return (
    <main className="mx-auto min-h-[70vh] max-w-6xl px-4 py-10">
      <Suspense fallback={<CardsSkeleton count={6} height="h-40" />}>
        <Stores />
      </Suspense>
    </main>
  );
}
