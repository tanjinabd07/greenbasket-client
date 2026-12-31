"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { PackagePlus, ArrowLeft } from "lucide-react";
import { authFetch } from "@/lib/api";
import toast from "react-hot-toast";
import ImageInput from "@/components/ImageInput";
import { api, CATEGORIES } from "@/lib/manager";

const emptyForm = {
  name: "",
  image: "",
  category: "",
  unit: "",
  price: "",
  discount: "0",
  stock: "",
  description: "",
};

export default function AddProductPage() {
  const router = useRouter();

  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [storeName, setStoreName] = useState("");
  const [storeLocked, setStoreLocked] = useState(false);

  useEffect(() => {
    api<{ profile: { storeName: string } }>("/api/manager/profile")
      .then(({ profile }) => {
        if (profile.storeName) {
          setStoreName(profile.storeName);
          setStoreLocked(true);
        }
      })
      .catch(() => {});
  }, []);

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >,
  ) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!form.image) {
      toast.error("Please upload a product image.");
      return;
    }

    if (Number(form.discount) >= 100) {
      toast.error("Discount must be less than 100%.");
      return;
    }

    setLoading(true);
    setMessage("");
    setError("");

    try {
      // authFetch adds the Better Auth token so the Express server knows who you are
      const response = await authFetch("/api/products", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...form,
          storeName: storeName.trim(),
          name: form.name.trim(),
          image: form.image.trim(),
          unit: form.unit.trim(),
          description: form.description.trim(),
          price: Number(form.price),
          discount: Number(form.discount),
          stock: Number(form.stock),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to add product");
      }

      setMessage("Product added successfully!");
      toast.success("Product added successfully!");
      setStoreLocked(true);
      setForm(emptyForm);
    } catch (err) {
      const text = err instanceof Error ? err.message : "Something went wrong";
      setError(text);
      toast.error(text);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="max-w-3xl">
        <Link
          href="/manager/store"
          className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-green-700 hover:text-green-900"
        >
          <ArrowLeft size={17} />
          Back to My Store
        </Link>

        <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
          <div className="bg-green-600 px-6 py-7 text-white sm:px-8">
            <div className="flex items-center gap-3">
              <PackagePlus size={30} />

              <div>
                <h1 className="text-2xl font-extrabold">Add New Product</h1>
                <p className="mt-1 text-sm text-green-50">
                  Add grocery products to your store.
                </p>
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5 p-6 sm:p-8">
            {message && (
              <div className="rounded-lg bg-green-50 p-4 text-sm font-medium text-green-700">
                {message}
              </div>
            )}

            {error && (
              <div className="rounded-lg bg-red-50 p-4 text-sm font-medium text-red-600">
                {error}
              </div>
            )}

            {/* Store Name */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Store Name *
              </label>

              <input
                value={storeName}
                onChange={(e) => setStoreName(e.target.value)}
                readOnly={storeLocked}
                required
                placeholder="Example: Fresh Mart Dhanmondi"
                className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none read-only:bg-gray-100 focus:border-green-500"
              />

              {storeLocked && (
                <p className="mt-1 text-xs text-gray-400">
                  You can change the store name from My Profile.
                </p>
              )}
            </div>

            {/* Product Name */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Product Name *
              </label>

              <input
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Example: Green Apple"
                required
                className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none focus:border-green-500"
              />
            </div>

            {/* Image URL */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Product Image *
              </label>

              <ImageInput
                value={form.image}
                onChange={(image) =>
                  setForm((previous) => ({ ...previous, image }))
                }
              />
            </div>

            {/* Category and Unit */}
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Category *
                </label>

                <select
                  name="category"
                  value={form.category}
                  onChange={handleChange}
                  required
                  className="w-full rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-green-500"
                >
                  <option value="">Select Category</option>
                  {CATEGORIES.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Unit *
                </label>

                <input
                  name="unit"
                  value={form.unit}
                  onChange={handleChange}
                  placeholder="Example: 1 kg"
                  required
                  className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none focus:border-green-500"
                />
              </div>
            </div>

            {/* Price, Discount and Stock */}
            <div className="grid gap-5 sm:grid-cols-3">
              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Price (৳) *
                </label>

                <input
                  name="price"
                  type="number"
                  min="0.01"
                  step="0.01"
                  value={form.price}
                  onChange={handleChange}
                  placeholder="250"
                  required
                  className="w-full rounded-lg border border-gray-200 px-3 py-3 text-sm outline-none focus:border-green-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Discount (%)
                </label>

                <input
                  name="discount"
                  type="number"
                  min="0"
                  max="99.99"
                  step="0.01"
                  value={form.discount}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-gray-200 px-3 py-3 text-sm outline-none focus:border-green-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Stock *
                </label>

                <input
                  name="stock"
                  type="number"
                  min="0"
                  step="1"
                  value={form.stock}
                  onChange={handleChange}
                  placeholder="50"
                  required
                  className="w-full rounded-lg border border-gray-200 px-3 py-3 text-sm outline-none focus:border-green-500"
                />
              </div>
            </div>

            {/* Description */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Product Description
              </label>

              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                rows={4}
                placeholder="Write a short description about this product..."
                className="w-full resize-none rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none focus:border-green-500"
              />
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-green-600 px-6 py-4 text-sm font-bold text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:bg-gray-400"
            >
              <PackagePlus size={18} />
              {loading ? "Adding Product..." : "Add Product"}
            </button>

            {message && (
              <button
                type="button"
                onClick={() => router.push("/manager/store")}
                className="w-full rounded-lg border border-green-600 px-6 py-3 text-sm font-semibold text-green-700 hover:bg-green-50"
              >
                View Products
              </button>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}
