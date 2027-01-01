"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import PriceSummary from "@/components/PriceSummary";
import { useAuth } from "@/context/AuthContext";
import { api, errorText, inputClass } from "@/lib/manager";

type Item = {
  _id: string;
  name: string;
  price: number;
  originalPrice?: number;
  qty: number;
};

export default function CheckoutPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [items, setItems] = useState<Item[] | null>(null);
  const [form, setForm] = useState({ name: "", phone: "", address: "" });
  const [paying, setPaying] = useState(false);
  const [method, setMethod] = useState<"cod" | "card">("cod");
  const userId = user?.id;

  useEffect(() => {
    try {
      const saved: Item[] = JSON.parse(
        localStorage.getItem("greenbasket_cart") || "[]",
      );
      setItems(saved);

      const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
      void Promise.all(
        saved.map(async (item) => {
          try {
            const res = await fetch(`${API_URL}/api/products/${item._id}`);
            if (!res.ok) return item;
            const { product } = await res.json();
            return {
              ...item,
              originalPrice: product.price,
              price: Math.round(product.price * (100 - (product.discount || 0))) / 100,
            };
          } catch {
            return item;
          }
        }),
      ).then(setItems);
    } catch {
      setItems([]);
    }
  }, []);

  useEffect(() => {
    if (!loading && !userId) router.replace("/login");
  }, [loading, userId, router]);

  // profile থেকে আগের তথ্য বসানো
  useEffect(() => {
    if (!userId) return;
    api<{ profile: typeof form }>("/api/customer/profile")
      .then(({ profile }) =>
        setForm((f) => ({
          name: f.name || profile.name,
          phone: f.phone || profile.phone,
          address: f.address || profile.address,
        })),
      )
      .catch(() => {});
  }, [userId]);

  if (loading || !user || !items) {
    return (
      <p className="p-10 text-center text-gray-500">Loading checkout...</p>
    );
  }

  if (items.length === 0) {
    return (
      <div className="p-16 text-center">
        <p className="text-gray-600">Your cart is empty.</p>
        <Link
          href="/shop"
          className="mt-4 inline-block font-semibold text-green-700"
        >
          Browse Products
        </Link>
      </div>
    );
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      setPaying(true);
      const data = await api<{ url?: string; orderNumber: string }>(
        "/api/payments/create-checkout-session",
        "POST",
        {
          delivery: form,
          paymentMethod: method,
          items: items.map((i) => ({ productId: i._id, quantity: i.qty })),
        },
      );

      if (data.url) {
        window.location.assign(data.url);
        return;
      }

      localStorage.removeItem("greenbasket_cart");
      window.dispatchEvent(new Event("cart:updated"));
      router.push(`/payment/success?order=${data.orderNumber}`);
    } catch (error) {
      toast.error(errorText(error));
      setPaying(false);
    }
  };

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-10">
      <div className="mx-auto grid max-w-5xl gap-8 lg:grid-cols-3">
        <form
          onSubmit={submit}
          className="space-y-5 rounded-2xl bg-white p-6 shadow-sm lg:col-span-2"
        >
          <h1 className="text-2xl font-bold text-gray-900">Delivery Address</h1>

          {(
            [
              ["name", "Customer Name", "text"],
              ["phone", "Contact Number", "tel"],
            ] as const
          ).map(([key, label, type]) => (
            <label key={key} className="block">
              <span className="mb-2 block text-sm font-semibold text-gray-700">
                {label}
              </span>
              <input
                required
                type={type}
                pattern={key === "phone" ? "[0-9+ \\-]{6,20}" : undefined}
                value={form[key]}
                onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                className={inputClass}
              />
            </label>
          ))}

          <label className="block">
            <span className="mb-2 block text-sm font-semibold text-gray-700">
              Delivery Address
            </span>
            <textarea
              required
              rows={3}
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className={inputClass}
            />
          </label>

          <fieldset className="space-y-2">
            <legend className="mb-2 text-sm font-semibold text-gray-700">Payment Method</legend>
            {(
              [
                ["cod", "Cash on Delivery"],
                ["card", "Pay Online (Card via Stripe)"],
              ] as const
            ).map(([value, label]) => (
              <label key={value} className="flex cursor-pointer items-center gap-3 rounded-lg border border-gray-200 px-4 py-3 text-sm">
                <input
                  type="radio"
                  name="method"
                  checked={method === value}
                  onChange={() => setMethod(value)}
                  className="accent-green-600"
                />
                {label}
              </label>
            ))}
          </fieldset>

          <button
            type="submit"
            disabled={paying}
            className="w-full rounded-lg bg-green-600 py-3 font-bold text-white hover:bg-green-700 disabled:opacity-60"
          >
            {paying ? "Please wait..." : method === "cod" ? "Place Order" : "Continue to Payment"}
          </button>
        </form>

        <aside className="h-fit rounded-2xl bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-gray-900">Order Summary</h2>
          {items.map((i) => (
            <div
              key={i._id}
              className="mt-3 flex justify-between gap-3 text-sm text-gray-600"
            >
              <span>
                {i.name} × {i.qty}
              </span>
              <span>৳{(i.price * i.qty).toFixed(2)}</span>
            </div>
          ))}
          <PriceSummary items={items} />
        </aside>
      </div>
    </main>
  );
}
