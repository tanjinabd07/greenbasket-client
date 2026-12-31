"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ShoppingCart,
  PackageCheck,
  Pencil,
  Minus,
  Plus,
  CheckCircle2,
  Heart,
  Truck,
  ShieldCheck,
} from "lucide-react";

import { Product } from "@/components/ProductCard";
import { useAuth } from "@/context/AuthContext";
import { addToCart } from "@/lib/cart";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

function ProductDetails() {
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;

  const { user } = useAuth();

  const currentUser = user as { id?: string; role?: string } | null | undefined;

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [quantity, setQuantity] = useState(0);
  const [added, setAdded] = useState(false);
  const [wishlist, setWishlist] = useState(false);

  useEffect(() => {
    if (!id) return;

    const fetchProduct = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(`${API_URL}/api/products/${id}`);
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Product not found");
        }

        setProduct(data.product);
        setQuantity(0);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Something went wrong");
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id]);

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <p className="text-lg font-semibold text-green-700">
          Loading product details...
        </p>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="py-32 text-center">
        <h2 className="text-2xl font-bold text-gray-800">Product Not Found</h2>

        <p className="mt-2 text-sm text-gray-500">
          {error || "This product is not available."}
        </p>

        <Link
          href="/shop"
          className="mt-6 inline-flex rounded-lg bg-green-600 px-6 py-3 text-white hover:bg-green-700"
        >
          Back to Shop
        </Link>
      </div>
    );
  }

  const discount = product.discount ?? 0;
  const finalPrice = product.price - (product.price * discount) / 100;

  const totalPrice = finalPrice * quantity;

  const owner = (product as Product & { managerId?: string }).managerId;

  const canEdit =
    currentUser?.role === "manager" &&
    !!owner &&
    owner === String(currentUser?.id);

  const handleAddToCart = () => {
    if (quantity <= 0 || product.stock <= 0) return;

    if (quantity > product.stock) return;

    addToCart(
      {
        _id: product._id,
        name: product.name,
        price: finalPrice,
      },
      quantity,
    );

    setAdded(true);

    setTimeout(() => {
      setAdded(false);
    }, 1800);
  };

  return (
    <main className="min-h-screen bg-[#f8faf8] py-8 sm:py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <div className="mb-7 flex flex-wrap items-center gap-2 text-sm text-gray-500">
          <Link href="/" className="hover:text-green-600">
            Home
          </Link>

          <span>/</span>

          <Link href="/shop" className="hover:text-green-600">
            Shop
          </Link>

          <span>/</span>

          <span className="font-semibold text-green-700">{product.name}</span>
        </div>

        {/* Product Details */}
        <div className="grid gap-8 lg:grid-cols-2">
          {/* Left: Product Image */}
          <div className="space-y-4">
            <div className="relative flex min-h-[350px] items-center justify-center overflow-hidden rounded-3xl border border-gray-100 bg-white p-8 shadow-sm sm:min-h-[520px]">
              {discount > 0 && (
                <span className="absolute left-6 top-6 z-10 rounded-full bg-red-500 px-5 py-2 text-sm font-bold text-white shadow">
                  {discount}% OFF
                </span>
              )}

              <button
                type="button"
                onClick={() => setWishlist(!wishlist)}
                aria-label="Toggle wishlist"
                className="absolute right-6 top-6 z-10 flex h-11 w-11 items-center justify-center rounded-full border border-gray-100 bg-white text-gray-500 shadow-sm transition hover:text-red-500"
              >
                <Heart
                  size={21}
                  className={wishlist ? "fill-red-500 text-red-500" : ""}
                />
              </button>

              <img
                src={product.image}
                alt={product.name}
                className="max-h-[420px] w-full object-contain transition duration-300 hover:scale-105"
              />
            </div>

            {/* Small Image Preview */}
            <div className="flex gap-3">
              <div className="flex h-20 w-20 items-center justify-center rounded-xl border-2 border-green-600 bg-white p-2">
                <img
                  src={product.image}
                  alt={product.name}
                  className="h-full w-full object-contain"
                />
              </div>
            </div>
          </div>

          {/* Right: Product Information */}
          <div className="rounded-3xl border border-gray-100 bg-white p-6 shadow-sm sm:p-9">
            <div className="mb-5 flex items-center justify-between">
              <span className="rounded-full bg-green-50 px-4 py-2 text-xs font-bold uppercase tracking-wider text-green-700">
                {product.category}
              </span>

              <span
                className={`flex items-center gap-1.5 text-sm font-semibold ${
                  product.stock > 0 ? "text-green-600" : "text-red-500"
                }`}
              >
                <span
                  className={`h-2 w-2 rounded-full ${
                    product.stock > 0 ? "bg-green-500" : "bg-red-500"
                  }`}
                />

                {product.stock > 0 ? "In Stock" : "Out of Stock"}
              </span>
            </div>

            <h1 className="text-3xl font-extrabold leading-tight text-gray-900 sm:text-4xl">
              {product.name}
            </h1>

            <p className="mt-3 text-sm text-gray-500">
              Product unit: {product.unit}
            </p>

            {/* Price */}
            <div className="mt-7 border-b border-gray-100 pb-7">
              <div className="flex flex-wrap items-center gap-3">
                <span className="text-4xl font-extrabold text-green-700">
                  ৳{finalPrice.toFixed(2)}
                </span>

                {discount > 0 && (
                  <span className="text-xl text-gray-400 line-through">
                    ৳{product.price.toFixed(2)}
                  </span>
                )}
              </div>

              {discount > 0 && (
                <p className="mt-2 text-sm font-semibold text-orange-600">
                  You save ৳{(product.price - finalPrice).toFixed(2)}
                </p>
              )}
            </div>

            {/* Description */}
            <div className="py-7">
              <h3 className="text-lg font-bold text-gray-900">
                Product Description
              </h3>

              <p className="mt-3 text-sm leading-7 text-gray-600">
                {product.description ||
                  "Fresh quality grocery product from GreenBasket."}
              </p>
            </div>

            {/* Stock */}
            <div className="mb-6 flex items-center gap-3 rounded-xl bg-green-50 p-4">
              <PackageCheck className="text-green-600" size={23} />

              <div>
                <p className="text-sm font-bold text-gray-800">Availability</p>

                <p className="text-xs text-gray-600">
                  {product.stock > 0
                    ? `${product.stock} items available`
                    : "Currently unavailable"}
                </p>
              </div>
            </div>

            {/* Quantity */}
            <div className="mb-6">
              <p className="mb-3 text-sm font-bold text-gray-800">
                Select Quantity
              </p>

              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center rounded-xl border border-gray-200 bg-white p-1">
                  <button
                    type="button"
                    onClick={() => setQuantity((prev) => Math.max(0, prev - 1))}
                    disabled={quantity <= 0}
                    className="flex h-11 w-11 items-center justify-center rounded-lg text-gray-700 transition hover:bg-green-50 disabled:opacity-40"
                  >
                    <Minus size={17} />
                  </button>

                  <span className="w-14 text-center text-lg font-bold text-gray-900">
                    {quantity}
                  </span>

                  <button
                    type="button"
                    onClick={() =>
                      setQuantity((prev) => Math.min(product.stock, prev + 1))
                    }
                    disabled={quantity >= product.stock}
                    className="flex h-11 w-11 items-center justify-center rounded-lg text-gray-700 transition hover:bg-green-50 disabled:opacity-40"
                  >
                    <Plus size={17} />
                  </button>
                </div>

                <p className="text-sm text-gray-500">
                  Maximum: {product.stock}
                </p>
              </div>
            </div>

            {/* Total Price */}
            <div className="mb-5 flex items-center justify-between rounded-xl bg-gray-50 px-4 py-3">
              <span className="text-sm font-semibold text-gray-600">
                Total Price
              </span>

              <span className="text-xl font-extrabold text-green-700">
                ৳{totalPrice.toFixed(2)}
              </span>
            </div>

            {/* Add to Cart */}
            <button
              type="button"
              onClick={handleAddToCart}
              disabled={quantity === 0 || product.stock <= 0}
              className="flex w-full items-center justify-center gap-3 rounded-xl bg-green-600 px-6 py-4 text-base font-bold text-white shadow-md transition hover:bg-green-700 disabled:cursor-not-allowed disabled:bg-gray-300"
            >
              {added ? <CheckCircle2 size={21} /> : <ShoppingCart size={21} />}

              {product.stock <= 0
                ? "Out of Stock"
                : quantity === 0
                  ? "Select Quantity"
                  : added
                    ? "Added to Cart!"
                    : "Add to Cart"}
            </button>

            {/* Edit Product */}
            {canEdit && (
              <button
                type="button"
                onClick={() => router.push("/manager/store")}
                className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-green-600 px-6 py-3 font-semibold text-green-700 transition hover:bg-green-50"
              >
                <Pencil size={17} />
                Edit Product
              </button>
            )}

            {/* Benefits */}
            <div className="mt-7 grid grid-cols-2 gap-4 border-t border-gray-100 pt-6">
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <Truck size={20} className="text-green-600" />
                Fast Delivery
              </div>

              <div className="flex items-center gap-2 text-sm text-gray-600">
                <ShieldCheck size={20} className="text-green-600" />
                Secure Shopping
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

export default function ProductDetailsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[60vh] items-center justify-center">
          <p className="text-lg font-semibold text-green-700">
            Loading product details...
          </p>
        </div>
      }
    >
      <ProductDetails />
    </Suspense>
  );
}
