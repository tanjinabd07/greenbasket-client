const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

async function getToken(): Promise<string> {
  const res = await fetch("/api/auth/token", { credentials: "include" });
  if (!res.ok) throw new Error("Please login first.");
  const data = await res.json();
  return data.token;
}

// backend-এ login লাগে এমন সব call এটা দিয়ে করুন
export async function authFetch(path: string, options: RequestInit = {}) {
  const token = await getToken();

  return fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      ...(options.headers || {}),
      Authorization: `Bearer ${token}`,
    },
  });
}
