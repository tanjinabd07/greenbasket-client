"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Truck,
  Headset,
  ShieldCheck,
  PackageCheck,
  ArrowRight,
  ShoppingBag,
  Eye,
  Star,
} from "lucide-react";
import type { Product } from "@/components/ProductCard";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const benefits = [
  {
    icon: Truck,
    title: "Free Shipping",
    description: "Free shipping with discount",
  },
  {
    icon: Headset,
    title: "Great Support 24/7",
    description: "Instant access to Contact",
  },
  {
    icon: ShieldCheck,
    title: "100% Secure Payment",
    description: "We ensure your money is safe",
  },
  {
    icon: PackageCheck,
    title: "Money-Back Guarantee",
    description: "30 days money-back",
  },
];

export default function FeaturedProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [addedProductId, setAddedProductId] = useState("");

  // Fetch dynamic products from backend
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await fetch(`${API_URL}/api/products`);
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to load products");
        }

        setProducts((data.products || []).slice(0, 8));
      } catch (err) {
        setError(err instanceof Error ? err.message : "Something went wrong");
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  // Add one item without replacing the existing cart quantity
  const handleAddToCart = (product: Product) => {
    if (product.stock <= 0) return;

    try {
      const raw = localStorage.getItem("greenbasket_cart");
      const cart = raw ? JSON.parse(raw) : [];

      const finalPrice =
        product.price - (product.price * product.discount) / 100;

      const existingProduct = cart.find(
        (item: { _id: string }) => item._id === product._id,
      );

      if (existingProduct) {
        existingProduct.qty += 1;
      } else {
        cart.push({
          _id: product._id,
          name: product.name,
          price: finalPrice,
          qty: 1,
        });
      }

      localStorage.setItem("greenbasket_cart", JSON.stringify(cart));

      window.dispatchEvent(new Event("cart:updated"));

      setAddedProductId(product._id);
    } catch (err) {
      console.error("Failed to add product to cart:", err);
    }
  };

  return (
    <section className="relative overflow-hidden bg-white py-12 sm:py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Service Benefits */}
        <div className="mb-10 grid grid-cols-2 border-b border-gray-100 pb-7 md:grid-cols-4">
          {benefits.map((item, index) => {
            const Icon = item.icon;

            return (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: index * 0.1 }}
                className="group flex flex-col items-center border-b-2 border-transparent px-2 py-4 text-center transition hover:border-green-600"
              >
                <motion.div
                  whileHover={{ scale: 1.12, rotate: 5 }}
                  className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-green-50 text-green-600 transition group-hover:bg-green-600 group-hover:text-white"
                >
                  <Icon size={21} />
                </motion.div>

                <h3 className="text-xs font-bold text-gray-900 sm:text-sm">
                  {item.title}
                </h3>

                <p className="mt-1 text-[10px] text-gray-400 sm:text-xs">
                  {item.description}
                </p>
              </motion.div>
            );
          })}
        </div>

        {/* Heading */}
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-extrabold text-gray-900 sm:text-3xl">
              Featured Products
            </h2>

            <p className="mt-2 text-sm text-gray-500">
              Fresh and healthy products for your everyday needs.
            </p>
          </div>

          <Link
            href="/shop"
            className="flex shrink-0 items-center gap-2 text-xs font-semibold text-green-600 transition hover:text-green-800 sm:text-sm"
          >
            View All
            <ArrowRight size={16} />
          </Link>
        </div>

        {/* Loading */}
        {loading && (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-5">
            {[1, 2, 3, 4].map((item) => (
              <div
                key={item}
                className="h-64 animate-pulse rounded-lg bg-gray-100"
              />
            ))}
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="rounded-lg bg-red-50 py-12 text-center text-sm text-red-600">
            {error}
          </div>
        )}

        {/* Empty Products */}
        {!loading && !error && products.length === 0 && (
          <div className="rounded-lg bg-gray-50 py-16 text-center">
            <ShoppingBag className="mx-auto mb-3 text-gray-400" size={35} />
            <h3 className="font-bold text-gray-800">No Products Available</h3>
            <p className="mt-2 text-sm text-gray-500">
              Products will appear here when available.
            </p>
          </div>
        )}

        {/* Dynamic Product Cards */}
        {!loading && !error && products.length > 0 && (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4">
            {products.map((product, index) => {
              const finalPrice =
                product.price - (product.price * product.discount) / 100;

              return (
                <motion.div
                  key={product._id}
                  initial={{ opacity: 0, y: 25 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{
                    duration: 0.45,
                    delay: index * 0.08,
                  }}
                  whileHover={{ y: -6 }}
                  className="group relative overflow-hidden rounded-lg border border-gray-100 bg-white transition-shadow duration-300 hover:border-green-500 hover:shadow-xl"
                >
                  {/* Discount Badge */}
                  {product.discount > 0 && (
                    <span className="absolute left-2 top-2 z-10 rounded-sm bg-red-500 px-2 py-1 text-[10px] font-semibold text-white">
                      Sale {product.discount}%
                    </span>
                  )}

                  {/* Stock Badge */}
                  {product.stock <= 0 && (
                    <span className="absolute right-2 top-2 z-10 rounded-sm bg-gray-800 px-2 py-1 text-[9px] text-white">
                      Out of Stock
                    </span>
                  )}

                  {/* Product Image */}
                  <Link
                    href={`/shop/${product._id}`}
                    className="relative flex h-36 items-center justify-center overflow-hidden bg-white p-3 sm:h-48"
                  >
                    <motion.img
                      src={product.image}
                      alt={product.name}
                      loading="lazy"
                      whileHover={{ scale: 1.1 }}
                      transition={{ duration: 0.4 }}
                      className="h-full w-full object-contain"
                    />
                  </Link>

                  {/* Product Information */}
                  <div className="border-t border-gray-100 p-3 sm:p-4">
                    <p className="mb-1 truncate text-[10px] text-gray-400">
                      {product.storeName || "GreenBasket"} · {product.category}
                    </p>

                    <Link href={`/shop/${product._id}`}>
                      <h3 className="truncate text-xs font-semibold text-gray-800 transition hover:text-green-600 sm:text-sm">
                        {product.name}
                      </h3>
                    </Link>

                    <p className="mt-1 text-[10px] text-gray-400">
                      {product.unit}
                    </p>

                    {/* Price */}
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      <span className="text-xs font-bold text-gray-900 sm:text-sm">
                        ৳{finalPrice.toFixed(2)}
                      </span>

                      {product.discount > 0 && (
                        <span className="text-[10px] text-gray-400 line-through">
                          ৳{product.price.toFixed(2)}
                        </span>
                      )}
                    </div>

                    {/* Rating Placeholder Removed: no rating data in API */}

                    <div className="mt-3 flex items-center justify-between gap-2">
                      <span
                        className={`text-[10px] ${
                          product.stock > 0 ? "text-green-600" : "text-red-500"
                        }`}
                      >
                        {product.stock > 0 ? "In Stock" : "Out of Stock"}
                      </span>

                      <div className="flex items-center gap-2">
                        <Link
                          href={`/shop/${product._id}`}
                          aria-label={`View ${product.name}`}
                          className="rounded-full bg-gray-100 p-2 text-gray-600 transition hover:bg-green-100 hover:text-green-700"
                        >
                          <Eye size={14} />
                        </Link>

                        <motion.button
                          type="button"
                          disabled={product.stock <= 0}
                          onClick={() => handleAddToCart(product)}
                          whileHover={{ scale: 1.08 }}
                          whileTap={{ scale: 0.92 }}
                          aria-label={`Add ${product.name} to cart`}
                          className="rounded-full bg-green-600 p-2 text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:bg-gray-300"
                        >
                          <ShoppingBag size={14} />
                        </motion.button>
                      </div>
                    </div>

                    {addedProductId === product._id && (
                      <p className="mt-2 text-center text-[10px] font-semibold text-green-600">
                        Added to cart!
                      </p>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
