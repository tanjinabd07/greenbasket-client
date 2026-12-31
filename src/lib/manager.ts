import { authFetch } from "@/lib/api";

export const CATEGORIES = [
  "Fresh Fruits",
  "Vegetables",
  "Cooking",
  "Snacks",
  "Beverages",
  "Beauty & Health",
  "Bread & Bakery",
  "Dairy",
  "Meat & Fish",
];

export async function api<T = Record<string, unknown>>(
  path: string,
  method = "GET",
  body?: unknown,
): Promise<T> {
  const isForm = body instanceof FormData;
  const response = await authFetch(path, {
    method,
    headers:
      body && !isForm ? { "Content-Type": "application/json" } : undefined,
    body: isForm ? body : body ? JSON.stringify(body) : undefined,
  });
  const data = await response.json().catch(() => ({}));

  if (!response.ok) throw new Error(data.message || "Something went wrong");
  return data as T;
}

export const errorText = (error: unknown) =>
  error instanceof Error ? error.message : "Something went wrong";

export const inputClass =
  "w-full rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-green-500";
