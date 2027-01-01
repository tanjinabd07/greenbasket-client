"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ShoppingCart,
  Trash2,
  Plus,
  Minus,
  ArrowLeft,
  ShoppingBag,
} from "lucide-react";
import toast from "react-hot-toast";

type CartItem = {
  _id: string;
  name: string;
  price: number;
  qty: number;
  image?: string;
  stock?: number;
  discount?: number;
  storeName?: string;
};

const CART_KEY = "greenbasket_cart";
const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

// image, store name, stock আর বর্তমান দাম server থেকে আনা হয়
async function withDetails(item: CartItem): Promise<CartItem> {
  try {
    const res = await fetch(`${API_URL}/api/products/${item._id}`);
    if (!res.ok) return item;

    const { product } = await res.json();
    return {
      ...item,
      name: product.name,
      image: product.image,
      storeName: product.storeName || "GreenBasket Store",
      stock: product.stock,
      price: Math.round(product.price * (100 - (product.discount || 0))) / 100,
    };
  } catch {
    return item;
  }
}

export default function CartPage() {
  const [cart, setCart] = useState<CartItem[]>([]);
  const router = useRouter();

  const loadCart = useCallback(() => {
    try {
      const raw = localStorage.getItem(CART_KEY);
      const items: CartItem[] = raw ? JSON.parse(raw) : [];
      setCart(items);
    } catch {
      setCart([]);
    }
  }, []);

  useEffect(() => {
    loadCart();

    const refreshDetails = async () => {
      try {
        const items: CartItem[] = JSON.parse(
          localStorage.getItem(CART_KEY) || "[]",
        );
        const detailed = await Promise.all(items.map(withDetails));

        // এর মধ্যে cart বদলালে সেটা রাখা হয়
        const latest: CartItem[] = JSON.parse(
          localStorage.getItem(CART_KEY) || "[]",
        );
        const merged = latest.map((item) => ({
          ...item,
          ...detailed.find((d) => d._id === item._id),
          qty: item.qty,
        }));

        localStorage.setItem(CART_KEY, JSON.stringify(merged));
        setCart(merged);
      } catch (error) {
        console.error("Cart refresh failed:", error);
      }
    };
    void refreshDetails();

    const handleCartUpdate = () => loadCart();

    window.addEventListener("cart:updated", handleCartUpdate);

    return () => {
      window.removeEventListener("cart:updated", handleCartUpdate);
    };
  }, [loadCart]);

  const saveCart = (updatedCart: CartItem[]) => {
    setCart(updatedCart);
    localStorage.setItem(CART_KEY, JSON.stringify(updatedCart));
    window.dispatchEvent(new Event("cart:updated"));
  };

  const updateQuantity = (id: string, change: number) => {
    const updated = cart.map((item) => {
      if (item._id !== id) return item;

      const newQty = item.qty + change;

      return {
        ...item,
        qty: Math.max(1, Math.min(newQty, item.stock ?? 99)),
      };
    });

    saveCart(updated);
  };

  const removeItem = (id: string) => {
    const updated = cart.filter((item) => item._id !== id);
    saveCart(updated);
    toast.success("Product removed from cart");
  };

  const clearCart = () => {
    saveCart([]);
    toast.success("Cart cleared");
  };

  const subtotal = cart.reduce(
    (total, item) => total + item.price * item.qty,
    0,
  );

  const totalQuantity = cart.reduce((total, item) => total + item.qty, 0);

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-10">
      <div className="mx-auto max-w-6xl">
        <Link
          href="/shop"
          className="mb-8 inline-flex items-center gap-2 text-sm font-semibold text-green-700 hover:text-green-800"
        >
          <ArrowLeft size={18} />
          Continue Shopping
        </Link>

        <div className="mb-8 flex items-center gap-3">
          <ShoppingCart className="text-green-600" size={30} />
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Shopping Cart</h1>
            <p className="text-sm text-gray-500">
              {cart.length} different products in your cart
            </p>
          </div>
        </div>

        {cart.length === 0 ? (
          <div className="rounded-2xl bg-white p-12 text-center shadow-sm">
            <ShoppingBag size={60} className="mx-auto mb-5 text-gray-300" />
            <h2 className="text-2xl font-bold text-gray-800">
              Your cart is empty
            </h2>
            <p className="mt-2 text-gray-500">
              Add some fresh groceries to get started.
            </p>
            <Link
              href="/shop"
              className="mt-6 inline-block rounded-lg bg-green-600 px-7 py-3 font-semibold text-white hover:bg-green-700"
            >
              Browse Products
            </Link>
          </div>
        ) : (
          <div className="grid gap-8 lg:grid-cols-3">
            <section className="space-y-4 lg:col-span-2">
              <div className="flex justify-end">
                <button
                  onClick={clearCart}
                  className="text-sm font-semibold text-red-500 hover:text-red-700"
                >
                  Clear Cart
                </button>
              </div>

              {cart.map((item) => (
                <div
                  key={item._id}
                  className="flex flex-col gap-4 rounded-xl bg-white p-5 shadow-sm sm:flex-row sm:items-center"
                >
                  <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-green-50">
                    {item.image ? (
                      <img
                        src={item.image}
                        alt={item.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <ShoppingBag className="text-green-400" size={35} />
                    )}
                  </div>

                  <div className="flex-1">
                    <h3 className="font-bold text-gray-900">{item.name}</h3>
                    <p className="text-xs text-gray-500">{item.storeName}</p>
                    <p className="mt-1 text-lg font-bold text-green-700">
                      ৳{item.price.toFixed(2)}
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => updateQuantity(item._id, -1)}
                      disabled={item.qty <= 1}
                      className="rounded-md border p-2 text-gray-600 disabled:opacity-40"
                    >
                      <Minus size={16} />
                    </button>

                    <span className="min-w-6 text-center font-bold">
                      {item.qty}
                    </span>

                    <button
                      onClick={() => updateQuantity(item._id, 1)}
                      disabled={item.qty >= (item.stock ?? 99)}
                      className="rounded-md border p-2 text-gray-600 disabled:opacity-40"
                    >
                      <Plus size={16} />
                    </button>
                  </div>

                  <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
                    <p className="font-bold text-gray-900">
                      ৳{(item.price * item.qty).toFixed(2)}
                    </p>

                    <button
                      onClick={() => removeItem(item._id)}
                      className="text-red-500 hover:text-red-700"
                      aria-label={`Remove ${item.name}`}
                    >
                      <Trash2 size={19} />
                    </button>
                  </div>
                </div>
              ))}
            </section>

            <aside className="h-fit rounded-xl bg-white p-6 shadow-sm">
              <h2 className="text-xl font-bold text-gray-900">Order Summary</h2>

              <div className="mt-6 flex justify-between text-gray-600">
                <span>Total Quantity</span>
                <span>{totalQuantity}</span>
              </div>

              <div className="mt-3 flex justify-between text-gray-600">
                <span>Subtotal</span>
                <span>৳{subtotal.toFixed(2)}</span>
              </div>

              <div className="mt-4 flex justify-between border-t pt-4 text-lg font-bold text-gray-900">
                <span>Total</span>
                <span className="text-green-700">৳{subtotal.toFixed(2)}</span>
              </div>

              <button
                onClick={() => router.push("/checkout")}
                className="mt-7 w-full rounded-lg bg-green-600 py-3 font-bold text-white transition hover:bg-green-700"
              >
                Proceed to Checkout
              </button>

              <p className="mt-4 text-center text-xs text-gray-400">
                Secure checkout powered by Stripe
              </p>
            </aside>
          </div>
        )}
      </div>
    </main>
  );
}
