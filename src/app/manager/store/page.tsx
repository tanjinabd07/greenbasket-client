"use client";

import LoadError from "@/components/LoadError";
import { CardsSkeleton } from "@/components/Skeleton";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Package,
  Plus,
  Pencil,
  Trash2,
  X,
  RefreshCw,
  ShoppingBasket,
} from "lucide-react";
import toast from "react-hot-toast";
import { authFetch } from "@/lib/api";
import ImageInput from "@/components/ImageInput";
import { CATEGORIES } from "@/lib/manager";

type Product = {
  _id: string;
  name: string;
  image: string;
  category: string;
  unit: string;
  price: number;
  discount: number;
  stock: number;
  description: string;
  isActive: boolean;
};

const initialForm = {
  name: "",
  image: "",
  category: "",
  unit: "",
  price: "",
  discount: "0",
  stock: "",
  description: "",
};

export default function MyStorePage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(initialForm);

  const fetchProducts = useCallback(async () => {
    try {
      setLoading(true);
      setLoadError("");

      const response = await authFetch("/api/products/my-products");
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to load products");
      }

      setProducts(data.products || []);
    } catch (error) {
      setLoadError(
        error instanceof Error ? error.message : "Something went wrong",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const handleEdit = (product: Product) => {
    setEditingId(product._id);

    setForm({
      name: product.name,
      image: product.image,
      category: product.category,
      unit: product.unit,
      price: String(product.price),
      discount: String(product.discount),
      stock: String(product.stock),
      description: product.description || "",
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setForm(initialForm);
  };

  const handleUpdate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!editingId) return;

    try {
      setSaving(true);

      const response = await authFetch(`/api/products/${editingId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: form.name.trim(),
          image: form.image.trim(),
          category: form.category.trim(),
          unit: form.unit.trim(),
          price: Number(form.price),
          discount: Number(form.discount),
          stock: Number(form.stock),
          description: form.description.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Product update failed");
      }

      toast.success("Product updated successfully!");

      handleCancelEdit();
      await fetchProducts();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Update failed");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this product?",
    );

    if (!confirmed) return;

    try {
      const response = await authFetch(`/api/products/${id}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Delete failed");
      }

      toast.success("Product deleted successfully!");

      setProducts((previous) =>
        previous.filter((product) => product._id !== id),
      );

      if (editingId === id) {
        handleCancelEdit();
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Delete failed");
    }
  };

  const handleFormChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  return (
    <div>
      <div>
        {/* Header */}
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="mb-2 font-semibold text-green-600">
              GREENBASKET STORE
            </p>

            <h1 className="text-3xl font-bold text-gray-900">My Store</h1>

            <p className="mt-2 text-gray-500">
              Manage your grocery products from one place.
            </p>
          </div>

          <div className="flex gap-3">
            <button
              onClick={fetchProducts}
              className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-3 font-medium text-gray-700 hover:bg-gray-100"
            >
              <RefreshCw size={18} />
              Refresh
            </button>

            <Link
              href="/manager/add-product"
              className="flex items-center gap-2 rounded-lg bg-green-600 px-5 py-3 font-semibold text-white hover:bg-green-700"
            >
              <Plus size={19} />
              Add Product
            </Link>
          </div>
        </div>

        {/* Edit Form */}
        {editingId && (
          <section className="mb-8 rounded-xl border border-green-100 bg-white p-6 shadow-sm">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-900">Edit Product</h2>

              <button
                onClick={handleCancelEdit}
                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
              >
                <X size={22} />
              </button>
            </div>

            <form onSubmit={handleUpdate} className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Product Name
                </label>
                <input
                  required
                  name="name"
                  value={form.name}
                  onChange={handleFormChange}
                  className="w-full rounded-lg border border-gray-200 px-4 py-3 outline-none focus:border-green-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Product Image
                </label>
                <ImageInput
                  required
                  value={form.image}
                  onChange={(image) =>
                    setForm((previous) => ({ ...previous, image }))
                  }
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Category
                </label>
                <select
                  required
                  name="category"
                  value={form.category}
                  onChange={(e) =>
                    setForm({ ...form, category: e.target.value })
                  }
                  className="w-full rounded-lg border border-gray-200 bg-white px-4 py-3 outline-none focus:border-green-500"
                >
                  {!CATEGORIES.includes(form.category) && (
                    <option value={form.category}>{form.category}</option>
                  )}
                  {CATEGORIES.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Unit
                </label>
                <input
                  required
                  name="unit"
                  value={form.unit}
                  onChange={handleFormChange}
                  placeholder="e.g. 1 kg"
                  className="w-full rounded-lg border border-gray-200 px-4 py-3 outline-none focus:border-green-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Price (৳)
                </label>
                <input
                  required
                  type="number"
                  min="0.01"
                  step="0.01"
                  name="price"
                  value={form.price}
                  onChange={handleFormChange}
                  className="w-full rounded-lg border border-gray-200 px-4 py-3 outline-none focus:border-green-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Discount (%)
                </label>
                <input
                  type="number"
                  min="0"
                  max="99.99"
                  step="0.01"
                  name="discount"
                  value={form.discount}
                  onChange={handleFormChange}
                  className="w-full rounded-lg border border-gray-200 px-4 py-3 outline-none focus:border-green-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Stock
                </label>
                <input
                  required
                  type="number"
                  min="0"
                  step="1"
                  name="stock"
                  value={form.stock}
                  onChange={handleFormChange}
                  className="w-full rounded-lg border border-gray-200 px-4 py-3 outline-none focus:border-green-500"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Description
                </label>
                <textarea
                  name="description"
                  rows={3}
                  value={form.description}
                  onChange={handleFormChange}
                  className="w-full rounded-lg border border-gray-200 px-4 py-3 outline-none focus:border-green-500"
                />
              </div>

              <div className="flex gap-3 sm:col-span-2">
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-green-600 px-6 py-3 font-semibold text-white hover:bg-green-700 disabled:opacity-60"
                >
                  {saving ? "Updating..." : "Update Product"}
                </button>

                <button
                  type="button"
                  onClick={handleCancelEdit}
                  className="rounded-lg border border-gray-200 px-6 py-3 font-semibold text-gray-700 hover:bg-gray-100"
                >
                  Cancel
                </button>
              </div>
            </form>
          </section>
        )}

        {/* Products */}
        <section className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
          <div className="mb-6">
            <h2 className="text-xl font-bold text-gray-900">My Products</h2>
            <p className="mt-1 text-sm text-gray-500">
              View and manage all products added by you.
            </p>
          </div>

          {loading ? (
            <CardsSkeleton className="sm:grid-cols-2 xl:grid-cols-3" />
          ) : loadError ? (
            <LoadError message={loadError} onRetry={fetchProducts} backHref="/manager" backLabel="Go to Dashboard" />
          ) : products.length === 0 ? (
            <div className="py-16 text-center">
              <Package className="mx-auto mb-4 text-gray-300" size={55} />

              <h3 className="text-lg font-semibold text-gray-800">
                No Products Found
              </h3>

              <p className="mt-2 text-gray-500">
                You have not added any products yet.
              </p>

              <Link
                href="/manager/add-product"
                className="mt-5 inline-flex items-center gap-2 rounded-lg bg-green-600 px-5 py-3 font-semibold text-white hover:bg-green-700"
              >
                <Plus size={18} />
                Add Your First Product
              </Link>
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {products.map((product) => (
                <div
                  key={product._id}
                  className="overflow-hidden rounded-xl border border-gray-100 transition hover:shadow-md"
                >
                  <div className="relative h-48 bg-gray-100">
                    <img
                      src={product.image}
                      alt={product.name}
                      className="h-full w-full object-cover"
                    />

                    <span
                      className={`absolute right-3 top-3 rounded-full px-3 py-1 text-xs font-semibold ${
                        product.stock > 0 && product.isActive
                          ? "bg-green-100 text-green-700"
                          : "bg-red-100 text-red-700"
                      }`}
                    >
                      {product.stock > 0 && product.isActive
                        ? "In Stock"
                        : "Unavailable"}
                    </span>
                  </div>

                  <div className="p-5">
                    <p className="text-xs font-semibold uppercase tracking-wide text-green-600">
                      {product.category}
                    </p>

                    <h3 className="mt-2 text-lg font-bold text-gray-900">
                      {product.name}
                    </h3>

                    <p className="mt-1 text-sm text-gray-500">
                      Unit: {product.unit}
                    </p>

                    <div className="mt-3 flex items-center justify-between">
                      <span className="text-lg font-bold text-green-700">
                        ৳{product.price}
                      </span>

                      <span className="text-sm text-gray-500">
                        Stock: {product.stock}
                      </span>
                    </div>

                    {product.discount > 0 && (
                      <p className="mt-2 text-sm font-medium text-orange-600">
                        {product.discount}% Discount
                      </p>
                    )}

                    <div className="mt-5 flex gap-3">
                      <button
                        onClick={() => handleEdit(product)}
                        className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-green-50 px-3 py-2.5 font-semibold text-green-700 hover:bg-green-100"
                      >
                        <Pencil size={16} />
                        Edit
                      </button>

                      <button
                        onClick={() => handleDelete(product._id)}
                        className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-red-50 px-3 py-2.5 font-semibold text-red-600 hover:bg-red-100"
                      >
                        <Trash2 size={16} />
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
