"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { Eye, EyeOff, Lock, Mail } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { signIn } from "@/lib/auth-client";

interface LoginForm {
  email: string;
  password: string;
}

export default function LoginPage() {
  const router = useRouter();
  const { refreshUser } = useAuth();

  const [form, setForm] = useState<LoginForm>({
    email: "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const getSafeCallback = () => {
    const params = new URLSearchParams(window.location.search);
    const callbackUrl = params.get("callbackUrl");

    return callbackUrl?.startsWith("/") && !callbackUrl.startsWith("//")
      ? callbackUrl
      : null;
  };

  const handleGoogleLogin = async () => {
    if (googleLoading) return;
    setGoogleLoading(true);

    try {
      const { error } = await signIn.social({
        provider: "google",
        callbackURL: getSafeCallback() || "/",
      });

      if (error) {
        console.log("Google error:", error);
        toast.error(error.message || "Google login failed. Please try again.");
        setGoogleLoading(false);
      }
    } catch (err) {
      console.log("Google exception:", err);
      toast.error("Google login failed. Please try again.");
      setGoogleLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (loading) return;

    if (!form.email.trim() || !form.password) {
      toast.error("Please enter your email and password.");
      return;
    }

    setLoading(true);

    try {
      const { data, error } = await signIn.email({
        email: form.email.trim(),
        password: form.password,
      });

      if (error) {
        throw new Error(error.message || "Invalid email or password.");
      }

      if (!data?.user) {
        throw new Error("User information was not returned.");
      }

      // Update authentication context and Navbar
      await refreshUser();

      toast.success("Logged in successfully!");

      // Redirect according to user role
      const dashboardRoutes: Record<string, string> = {
        admin: "/dashboard/admin",
        manager: "/dashboard/manager",
        customer: "/dashboard/customer",
      };

      // Better Auth-এ role "user", dashboard route-এ "customer"
      const rawRole = (data.user as { role?: string }).role;
      const role = rawRole === "user" ? "customer" : rawRole;

      const dashboard = (role && dashboardRoutes[role]) || "/";

      router.push(getSafeCallback() || dashboard);
      router.refresh();
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again.";

      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const inputWrap =
    "flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 focus-within:border-green-600 focus-within:ring-2 focus-within:ring-green-600/20";

  const inputCls =
    "w-full bg-transparent outline-none placeholder:text-slate-400";

  const labelCls = "mb-2 block text-sm font-semibold text-slate-800";

  return (
    <section className="mx-auto my-10 max-w-md rounded-3xl bg-white p-8 shadow-xl sm:p-10">
      <p className="text-sm font-bold uppercase tracking-wider text-green-700">
        Welcome back
      </p>

      <h1 className="mt-2 text-4xl font-extrabold text-slate-900">Login</h1>

      <p className="mt-3 text-slate-500">
        Log in to continue shopping fresh groceries.
      </p>

      <form onSubmit={handleSubmit} className="mt-8 space-y-5">
        {/* Email */}
        <div>
          <label className={labelCls} htmlFor="email">
            Email Address
          </label>

          <div className={inputWrap}>
            <Mail size={20} className="text-slate-400" />

            <input
              id="email"
              name="email"
              type="email"
              required
              value={form.email}
              onChange={handleChange}
              placeholder="you@example.com"
              className={inputCls}
            />
          </div>
        </div>

        {/* Password */}
        <div>
          <div className="mb-2 flex items-center justify-between">
            <label className={labelCls} htmlFor="password">
              Password
            </label>

            <Link
              href="/forgot-password"
              className="text-sm font-semibold text-green-700 hover:underline"
            >
              Forgot Password?
            </Link>
          </div>

          <div className={inputWrap}>
            <Lock size={20} className="text-slate-400" />

            <input
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              required
              value={form.password}
              onChange={handleChange}
              placeholder="Your password"
              className={inputCls}
            />

            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="text-slate-400 hover:text-slate-600"
            >
              {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </div>
        </div>

        {/* Login Button */}
        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-xl bg-green-600 py-3 text-lg font-bold text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? "Logging in..." : "Login"}
        </button>
      </form>

      {/* Divider */}
      <div className="my-6 flex items-center gap-4">
        <div className="h-px flex-1 bg-gray-200" />
        <span className="text-sm text-gray-400">OR</span>
        <div className="h-px flex-1 bg-gray-200" />
      </div>

      {/* Google Login Button */}
      <button
        type="button"
        onClick={handleGoogleLogin}
        disabled={googleLoading}
        className="flex w-full items-center justify-center gap-3 rounded-xl border border-gray-200 bg-white py-3.5 font-semibold text-gray-700 transition hover:border-green-300 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 48 48"
          className="h-5 w-5"
        >
          <path
            fill="#EA4335"
            d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 3.16 13.22l7.98 6.19C13.05 13.72 18.06 9.5 24 9.5z"
          />
          <path
            fill="#4285F4"
            d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.76 7.18l7.73 6c4.51-4.18 7.07-10.33 7.07-17.65z"
          />
          <path
            fill="#FBBC05"
            d="M11.14 28.59A14.4 14.4 0 0 1 10.4 24c0-1.59.27-3.13.74-4.59l-7.98-6.19A23.9 23.9 0 0 0 0 24c0 3.87.93 7.52 3.16 10.78l7.98-6.19z"
          />
          <path
            fill="#34A853"
            d="M24 48c6.47 0 11.9-2.13 15.87-5.8l-7.73-6c-2.14 1.44-4.89 2.3-8.14 2.3-5.94 0-10.95-4.22-12.86-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
          />
        </svg>
        {googleLoading ? "Redirecting..." : "Continue with Google"}
      </button>

      {/* Register Link */}
      <p className="mt-8 text-center text-slate-600">
        New to GreenBasket?{" "}
        <Link
          href="/register"
          className="font-bold text-green-700 hover:underline"
        >
          Register
        </Link>
      </p>
    </section>
  );
}
