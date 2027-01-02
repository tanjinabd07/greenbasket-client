"use client";

import { CardsSkeleton } from "@/components/Skeleton";
import LoadError from "@/components/LoadError";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import ProductCard, { Product } from "@/components/ProductCard";
import { useAuth } from "@/context/AuthContext";
import {
  Search,
  SlidersHorizontal,
  ChevronDown,
  ChevronRight,
  Pencil,
} from "lucide-react";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
const PAGE_SIZE = 6;

export default function ShopPage() {
  const router = useRouter();
  const { user } = useAuth();
  const currentUser = user as { id?: string; role?: string } | null | undefined;

  const [products, setProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [maxPrice, setMaxPrice] = useState(1500);
  const [sort, setSort] = useState("latest");
  const [inStockOnly, setInStockOnly] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await fetch(`${API_URL}/api/products`);

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to load products");
        }

        setProducts(data.products || []);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Something went wrong");
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  const categories = useMemo(
    () => [
      "All",
      ...Array.from(new Set(products.map((product) => product.category))),
    ],
    [products],
  );

  const filteredProducts = useMemo(() => {
    let result = [...products];

    if (search.trim()) {
      result = result.filter((product) =>
        product.name.toLowerCase().includes(search.toLowerCase()),
      );
    }

    if (category !== "All") {
      result = result.filter((product) => product.category === category);
    }

    result = result.filter((product) => product.price <= maxPrice);

    if (inStockOnly) {
      result = result.filter((product) => product.stock > 0);
    }

    if (sort === "price-low") {
      result.sort((a, b) => a.price - b.price);
    } else if (sort === "price-high") {
      result.sort((a, b) => b.price - a.price);
    } else if (sort === "name") {
      result.sort((a, b) => a.name.localeCompare(b.name));
    } else if (sort === "discount") {
      result.sort((a, b) => b.discount - a.discount);
    }

    return result;
  }, [products, search, category, maxPrice, sort, inStockOnly]);

  // filter, search বা sort বদলালে আবার ১ নম্বর page
  const [page, setPage] = useState(1);
  const filterKey = [search, category, maxPrice, sort, inStockOnly].join("|");
  const [lastFilterKey, setLastFilterKey] = useState(filterKey);
  if (filterKey !== lastFilterKey) {
    setLastFilterKey(filterKey);
    setPage(1);
  }

  const totalPages = Math.ceil(filteredProducts.length / PAGE_SIZE);
  const pageProducts = filteredProducts.slice(
    (page - 1) * PAGE_SIZE,
    page * PAGE_SIZE,
  );

  const goToPage = (next: number) => {
    setPage(next);
    document
      .getElementById("shop-products")
      ?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <main className="min-h-screen bg-[#f5f5f5]">
      {/* Shop Banner */}
      <section className="relative h-36 overflow-hidden bg-gray-900 sm:h-44">
        <img
          src="https://images.unsplash.com/photo-1542838132-92c53300491e?w=1600&q=85"
          alt="Fresh vegetables"
          className="absolute inset-0 h-full w-full object-cover"
        />

        <div className="absolute inset-0 bg-black/55" />

        <div className="relative mx-auto flex h-full max-w-6xl flex-col justify-center px-4 sm:px-6 lg:px-8">
          <p className="text-xs text-white/70">
            Home <ChevronRight className="mx-1 inline" size={12} />
            Categories <ChevronRight className="mx-1 inline" size={12} />
            <span className="text-green-400">Vegetables & Groceries</span>
          </p>

          <h1 className="mt-3 text-2xl font-extrabold text-white sm:text-3xl">
            Shop Fresh Products
          </h1>

          <p className="mt-1 text-xs text-white/80 sm:text-sm">
            Discover fresh groceries at the best prices.
          </p>
        </div>
      </section>

      {/* Shop Content */}
      <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[230px_1fr]">
          {/* Filter Sidebar */}
          <aside className="rounded-lg bg-white p-5 shadow-sm">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="flex items-center gap-2 font-bold text-gray-900">
                <SlidersHorizontal size={17} />
                Filter
              </h2>

              <button
                onClick={() => {
                  setCategory("All");
                  setMaxPrice(1500);
                  setSearch("");
                  setInStockOnly(false);
                }}
                className="text-xs font-semibold text-green-600 hover:text-green-800"
              >
                Reset
              </button>
            </div>

            {/* Categories */}
            <div className="border-b border-gray-100 pb-5">
              <h3 className="mb-4 flex items-center justify-between text-sm font-bold text-gray-900">
                All Categories
                <ChevronDown size={15} />
              </h3>

              <div className="space-y-3">
                {categories.map((item) => (
                  <label
                    key={item}
                    className="flex cursor-pointer items-center gap-2 text-xs text-gray-600"
                  >
                    <input
                      type="radio"
                      name="category"
                      checked={category === item}
                      onChange={() => setCategory(item)}
                      className="accent-green-600"
                    />
                    {item === "All" ? "All Categories" : item}
                  </label>
                ))}
              </div>
            </div>

            {/* Price Filter */}
            <div className="border-b border-gray-100 py-5">
              <h3 className="mb-4 flex items-center justify-between text-sm font-bold text-gray-900">
                Price
                <ChevronDown size={15} />
              </h3>

              <input
                type="range"
                min="0"
                max="1500"
                step="10"
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
                className="w-full cursor-pointer accent-green-600"
              />

              <div className="mt-2 flex justify-between text-xs text-gray-500">
                <span>৳0</span>
                <span>৳{maxPrice}</span>
              </div>
            </div>

            {/* Availability */}
            <div className="border-b border-gray-100 py-5">
              <h3 className="mb-4 text-sm font-bold text-gray-900">
                Availability
              </h3>

              <label className="flex cursor-pointer items-center gap-2 text-xs text-gray-600">
                <input
                  type="checkbox"
                  checked={inStockOnly}
                  onChange={(e) => setInStockOnly(e.target.checked)}
                  className="accent-green-600"
                />
                In Stock Only
              </label>
            </div>

            {/* Popular Tags */}
            <div className="pt-5">
              <h3 className="mb-4 text-sm font-bold text-gray-900">
                Popular Tags
              </h3>

              <div className="flex flex-wrap gap-2">
                {categories
                  .filter((item) => item !== "All")
                  .map((item) => (
                    <button
                      key={item}
                      onClick={() => setCategory(item)}
                      className={`rounded-full px-3 py-1.5 text-[10px] transition ${
                        category === item
                          ? "bg-green-600 text-white"
                          : "bg-gray-100 text-gray-600 hover:bg-green-100 hover:text-green-700"
                      }`}
                    >
                      {item}
                    </button>
                  ))}
              </div>
            </div>

            {/* Sale Products Banner */}
            <div className="relative mt-7 h-48 overflow-hidden rounded-lg">
              <img
                src="https://images.unsplash.com/photo-1540420773420-3366772f4999?w=500&q=85"
                alt="Fresh vegetables offer"
                className="absolute inset-0 h-full w-full object-cover"
              />

              <div className="absolute inset-0 bg-black/40" />

              <div className="relative flex h-full flex-col items-center justify-center p-3 text-center text-white">
                <p className="text-xs font-medium">Special Offer</p>
                <h3 className="mt-2 text-3xl font-extrabold text-orange-300">
                  Fresh Deals
                </h3>
                <p className="mt-2 text-xs">
                  Save more on your favorite groceries.
                </p>

                <Link
                  href="/shop"
                  className="mt-4 rounded-full bg-green-600 px-5 py-2 text-xs font-bold text-white hover:bg-green-700"
                >
                  Shop Now →
                </Link>
              </div>
            </div>
          </aside>

          {/* Products Area */}
          <div id="shop-products" className="scroll-mt-32">
            {/* Search and Sort */}
            <div className="mb-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div className="relative w-full sm:max-w-xs">
                <Search
                  size={17}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                />

                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search products..."
                  className="w-full rounded-md border border-gray-200 bg-white py-2.5 pl-10 pr-4 text-xs outline-none focus:border-green-500"
                />
              </div>

              <div className="flex items-center justify-between gap-3">
                <p className="text-xs text-gray-500">
                  <strong className="text-gray-900">
                    {filteredProducts.length}
                  </strong>{" "}
                  Results Found
                </p>

                <select
                  value={sort}
                  onChange={(e) => setSort(e.target.value)}
                  className="rounded-md border border-gray-200 bg-white px-3 py-2.5 text-xs text-gray-600 outline-none focus:border-green-500"
                >
                  <option value="latest">Latest</option>
                  <option value="price-low">Price: Low to High</option>
                  <option value="price-high">Price: High to Low</option>
                  <option value="discount">Biggest Discount</option>
                  <option value="name">Name: A to Z</option>
                </select>
              </div>
            </div>

            {/* Product Grid */}
            {loading ? (
              <CardsSkeleton />
            ) : error ? (
              <LoadError message={error} />
            ) : filteredProducts.length === 0 ? (
              <div className="rounded-lg bg-white py-24 text-center">
                <h3 className="font-bold text-gray-800">No Products Found</h3>
                <p className="mt-2 text-xs text-gray-500">
                  Try changing your search or filters.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-3">
                {pageProducts.map((product) => {
                  // only the manager who added this product sees the Edit button
                  const owner = (product as Product & { managerId?: string })
                    .managerId;
                  const canEdit =
                    currentUser?.role === "manager" &&
                    !!owner &&
                    owner === String(currentUser?.id);

                  return (
                    <div key={product._id} className="relative">
                      <ProductCard product={product} />

                      {canEdit && (
                        <button
                          type="button"
                          onClick={() => router.push("/manager")}
                          className="absolute bottom-3 left-3 z-20 inline-flex items-center gap-1 rounded-full bg-green-600 px-3 py-1.5 text-[11px] font-bold text-white shadow hover:bg-green-700"
                        >
                          <Pencil size={12} />
                          Edit
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {!loading && !error && totalPages > 1 && (
              <nav
                aria-label="Pagination"
                className="mt-8 flex flex-wrap items-center justify-center gap-2"
              >
                <button
                  type="button"
                  onClick={() => goToPage(page - 1)}
                  disabled={page === 1}
                  className="rounded-md border border-gray-200 bg-white px-3 py-2 text-xs font-semibold text-gray-600 hover:border-green-500 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Previous
                </button>

                {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => goToPage(n)}
                    aria-current={n === page ? "page" : undefined}
                    className={`h-8 w-8 rounded-md text-xs font-bold ${
                      n === page
                        ? "bg-green-600 text-white"
                        : "border border-gray-200 bg-white text-gray-600 hover:border-green-500"
                    }`}
                  >
                    {n}
                  </button>
                ))}

                <button
                  type="button"
                  onClick={() => goToPage(page + 1)}
                  disabled={page === totalPages}
                  className="rounded-md border border-gray-200 bg-white px-3 py-2 text-xs font-semibold text-gray-600 hover:border-green-500 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                </button>
              </nav>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}

