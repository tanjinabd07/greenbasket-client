"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, ShoppingCart, Tag } from "lucide-react";
import type { Product } from "@/components/ProductCard";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export default function SpecialOffers() {
  const [offers, setOffers] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchOffers = async () => {
      try {
        const response = await fetch(`${API_URL}/api/products/offers`);
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to load offers");
        }

        setOffers(data.products || []);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Something went wrong");
      } finally {
        setLoading(false);
      }
    };

    fetchOffers();
  }, []);

  return (
    <section className="bg-green-50/70 py-14 sm:py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Heading */}
        <div className="mb-8 flex items-center justify-between">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-green-600">
              Limited Time Deals
            </span>

            <h2 className="mt-2 text-2xl font-extrabold text-gray-900 sm:text-3xl">
              Special Offers
            </h2>

            <p className="mt-2 text-sm text-gray-500">
              Grab your favorite groceries at special prices.
            </p>
          </div>

          <Link
            href="/shop"
            className="flex items-center gap-2 text-xs font-semibold text-green-700 transition hover:text-green-900 sm:text-sm"
          >
            View All <ArrowRight size={16} />
          </Link>
        </div>

        {/* Loading */}
        {loading && (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="h-80 animate-pulse rounded-xl bg-white"
              />
            ))}
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="rounded-xl bg-white py-16 text-center text-sm text-red-500">
            {error}
          </div>
        )}

        {/* No Offers */}
        {!loading && !error && offers.length === 0 && (
          <div className="rounded-xl bg-white py-16 text-center">
            <Tag size={35} className="mx-auto mb-3 text-gray-400" />

            <h3 className="font-bold text-gray-800">
              No Special Offers Available
            </h3>

            <p className="mt-2 text-sm text-gray-500">
              Discounted products will appear here.
            </p>

            <Link
              href="/shop"
              className="mt-5 inline-flex items-center gap-2 rounded-full bg-green-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-green-700"
            >
              Explore Products <ArrowRight size={16} />
            </Link>
          </div>
        )}

        {/* Dynamic Offers */}
        {!loading && !error && offers.length > 0 && (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {offers.map((product, index) => {
              const finalPrice =
                product.price - (product.price * product.discount) / 100;

              const savings = product.price - finalPrice;

              return (
                <motion.div
                  key={product._id}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{
                    duration: 0.5,
                    delay: index * 0.1,
                  }}
                  whileHover={{ y: -6 }}
                  className="group overflow-hidden rounded-xl border border-green-100 bg-white transition-shadow duration-300 hover:shadow-xl"
                >
                  {/* Image */}
                  <Link
                    href={`/shop/${product._id}`}
                    className="relative block h-52 overflow-hidden bg-white"
                  >
                    <motion.img
                      src={product.image}
                      alt={product.name}
                      loading="lazy"
                      whileHover={{ scale: 1.1 }}
                      transition={{ duration: 0.4 }}
                      className="h-full w-full object-contain p-5"
                    />

                    <span className="absolute left-4 top-4 rounded-full bg-orange-500 px-3 py-1.5 text-xs font-bold text-white">
                      {product.discount}% OFF
                    </span>
                  </Link>

                  {/* Product Information */}
                  <div className="p-5">
                    <p className="text-xs text-gray-400">
                      {product.category} · {product.unit}
                    </p>

                    <Link href={`/shop/${product._id}`}>
                      <h3 className="mt-2 truncate text-lg font-bold text-gray-900 transition hover:text-green-600">
                        {product.name}
                      </h3>
                    </Link>

                    {/* Price */}
                    <div className="mt-3 flex flex-wrap items-center gap-3">
                      <span className="text-xl font-extrabold text-green-700">
                        ৳{finalPrice.toFixed(2)}
                      </span>

                      <span className="text-sm text-gray-400 line-through">
                        ৳{product.price.toFixed(2)}
                      </span>
                    </div>

                    <p className="mt-2 flex items-center gap-1 text-xs font-semibold text-orange-600">
                      <Tag size={13} />
                      Save ৳{savings.toFixed(2)}
                    </p>

                    {/* Stock */}
                    <p
                      className={`mt-2 text-xs ${
                        product.stock > 0 ? "text-green-600" : "text-red-500"
                      }`}
                    >
                      {product.stock > 0
                        ? `In Stock (${product.stock})`
                        : "Out of Stock"}
                    </p>

                    {/* Button */}
                    <motion.div
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      <Link
                        href={`/shop/${product._id}`}
                        className="mt-5 flex w-full items-center justify-center gap-2 rounded-lg bg-green-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-green-700"
                      >
                        View Product
                        <ShoppingCart size={17} />
                      </Link>
                    </motion.div>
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
