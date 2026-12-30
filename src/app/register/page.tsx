"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import {
  Eye,
  EyeOff,
  ImageIcon,
  Lock,
  Mail,
  User,
  Store,
  ShoppingBasket,
  Leaf,
  ArrowRight,
  Loader2,
} from "lucide-react";
import { signIn, signUp } from "@/lib/auth-client";

interface RegisterFormData {
  name: string;
  email: string;
  photoURL: string;
  password: string;
  role: "user" | "manager";
}

function validatePassword(password: string): string[] {
  const errors: string[] = [];

  if (!/[A-Z]/.test(password)) {
    errors.push("Must contain at least one uppercase letter.");
  }

  if (!/[a-z]/.test(password)) {
    errors.push("Must contain at least one lowercase letter.");
  }

  if (password.length < 6) {
    errors.push("Must be at least 6 characters long.");
  }

  return errors;
}

export default function RegisterPage() {
  const router = useRouter();

  const [form, setForm] = useState<RegisterFormData>({
    name: "",
    email: "",
    photoURL: "",
    password: "",
    role: "user",
  });

  const [passwordErrors, setPasswordErrors] = useState<string[]>([]);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (name === "password") {
      setPasswordErrors(validatePassword(value));
    }
  };

  const handleGoogleRegister = async () => {
    if (googleLoading) return;
    setGoogleLoading(true);

    try {
      const { error } = await signIn.social({
        provider: "google",
        callbackURL: "/",
      });

      if (error) {
        console.log("Google error:", error);
        toast.error(
          error.message || "Google sign up failed. Please try again.",
        );
        setGoogleLoading(false);
      }
    } catch (err) {
      console.log("Google exception:", err);
      toast.error("Google sign up failed. Please try again.");
      setGoogleLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (loading) return;

    const errors = validatePassword(form.password);
    setPasswordErrors(errors);

    if (errors.length > 0) {
      toast.error("Please enter a valid password.");
      return;
    }

    if (!form.name.trim() || !form.email.trim()) {
      toast.error("Please fill in all required fields.");
      return;
    }

    setLoading(true);

    try {
      const payload = {
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        image: form.photoURL.trim() || undefined,
        role: form.role,
      };

      const { error } = await signUp.email(payload);

      if (error) {
        throw new Error(error.message || "Registration failed!");
      }

      toast.success("Registration successful! Please login.");
      router.push("/login");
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
    "flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 transition focus-within:border-green-600 focus-within:ring-2 focus-within:ring-green-600/20";

  const inputCls =
    "w-full bg-transparent text-slate-800 outline-none placeholder:text-slate-400";

  const labelCls = "mb-2 block text-sm font-semibold text-slate-800";

  return (
    <main className="min-h-screen bg-[#F5FBF6] px-4 py-10 sm:py-14">
      <section className="mx-auto grid max-w-6xl overflow-hidden rounded-3xl bg-white shadow-xl lg:grid-cols-2">
        {/* Left Side - Branding */}
        <div className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-green-800 via-green-700 to-emerald-600 p-12 text-white lg:flex">
          <div className="absolute -right-24 -top-24 h-80 w-80 rounded-full bg-white/10" />

          <div className="absolute -bottom-32 -left-24 h-96 w-96 rounded-full bg-white/10" />

          <Link href="/" className="relative z-10 flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white text-green-700">
              <ShoppingBasket size={29} />
            </div>

            <span className="text-2xl font-extrabold">GreenBasket</span>
          </Link>

          <div className="relative z-10 space-y-6">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-4 py-2 text-sm font-medium">
              <Leaf size={16} />
              Freshness Starts Here
            </span>

            <h1 className="text-5xl font-extrabold leading-tight">
              Join GreenBasket &amp; Enjoy Fresh Shopping.
            </h1>

            <p className="max-w-md text-lg leading-8 text-green-50">
              Discover fresh groceries, affordable prices and convenient home
              delivery. Create your account and make grocery shopping easier.
            </p>

            <div className="grid grid-cols-2 gap-4 pt-5">
              <div className="rounded-2xl border border-white/20 bg-white/10 p-5">
                <ShoppingBasket size={27} />
                <h3 className="mt-3 font-bold">Fresh Products</h3>
                <p className="mt-1 text-sm text-green-100">
                  Quality groceries every day.
                </p>
              </div>

              <div className="rounded-2xl border border-white/20 bg-white/10 p-5">
                <Store size={27} />
                <h3 className="mt-3 font-bold">Trusted Stores</h3>
                <p className="mt-1 text-sm text-green-100">
                  Shop from grocery stores.
                </p>
              </div>
            </div>
          </div>

          <p className="relative z-10 text-sm text-green-100">
            © 2026 GreenBasket. All rights reserved.
          </p>
        </div>

        {/* Right Side - Registration Form */}
        <div className="flex items-center justify-center p-6 sm:p-10 lg:p-12">
          <div className="w-full max-w-md">
            {/* Mobile Logo */}
            <Link
              href="/"
              className="mb-8 flex items-center justify-center gap-2 lg:hidden"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-green-600 text-white">
                <ShoppingBasket size={26} />
              </div>

              <span className="text-2xl font-extrabold text-green-800">
                GreenBasket
              </span>
            </Link>

            <div className="mb-8">
              <span className="text-sm font-bold uppercase tracking-wider text-green-600">
                Create Account
              </span>

              <h2 className="mt-2 text-3xl font-extrabold text-gray-900">
                Join GreenBasket
              </h2>

              <p className="mt-2 text-sm leading-6 text-gray-500">
                Create your account to start shopping fresh groceries.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5" noValidate>
              {/* Full Name */}
              <div>
                <label htmlFor="name" className={labelCls}>
                  Full Name
                </label>

                <div className={inputWrap}>
                  <User size={20} className="shrink-0 text-slate-400" />

                  <input
                    id="name"
                    name="name"
                    type="text"
                    required
                    autoComplete="name"
                    value={form.name}
                    onChange={handleChange}
                    placeholder="Enter your full name"
                    className={inputCls}
                  />
                </div>
              </div>

              {/* Email */}
              <div>
                <label htmlFor="email" className={labelCls}>
                  Email Address
                </label>

                <div className={inputWrap}>
                  <Mail size={20} className="shrink-0 text-slate-400" />

                  <input
                    id="email"
                    name="email"
                    type="email"
                    required
                    autoComplete="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder="example@gmail.com"
                    className={inputCls}
                  />
                </div>
              </div>

              {/* Profile Photo URL */}
              <div>
                <label htmlFor="photoURL" className={labelCls}>
                  Profile Photo URL
                </label>

                <div className={inputWrap}>
                  <ImageIcon size={20} className="shrink-0 text-slate-400" />

                  <input
                    id="photoURL"
                    name="photoURL"
                    type="url"
                    value={form.photoURL}
                    onChange={handleChange}
                    placeholder="https://example.com/photo.jpg"
                    className={inputCls}
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <label htmlFor="password" className={labelCls}>
                  Password
                </label>

                <div
                  className={`${inputWrap} ${
                    passwordErrors.length > 0 ? "!border-red-500" : ""
                  }`}
                >
                  <Lock size={20} className="shrink-0 text-slate-400" />

                  <input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    required
                    autoComplete="new-password"
                    value={form.password}
                    onChange={handleChange}
                    placeholder="Create a strong password"
                    className={inputCls}
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                    className="shrink-0 text-slate-400 hover:text-green-600"
                  >
                    {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                  </button>
                </div>

                {passwordErrors.length > 0 && (
                  <ul className="mt-2 space-y-1 text-sm text-red-600">
                    {passwordErrors.map((msg) => (
                      <li key={msg}>• {msg}</li>
                    ))}
                  </ul>
                )}
              </div>

              {/* Role Selection */}
              <div>
                <label htmlFor="role" className={labelCls}>
                  Select Your Role
                </label>

                <div className={inputWrap}>
                  <Store size={20} className="shrink-0 text-slate-400" />

                  <select
                    id="role"
                    name="role"
                    value={form.role}
                    onChange={handleChange}
                    className="w-full bg-transparent text-sm text-slate-800 outline-none"
                  >
                    <option value="user">Normal User</option>
                    <option value="manager">Store Manager</option>
                  </select>
                </div>
              </div>

              {/* Register Button */}
              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-green-600 py-4 font-bold text-white shadow-lg shadow-green-100 transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <Loader2 size={20} className="animate-spin" />
                    Creating Account...
                  </>
                ) : (
                  <>
                    Register Now
                    <ArrowRight size={19} />
                  </>
                )}
              </button>
            </form>

            {/* Divider */}
            <div className="my-6 flex items-center gap-4">
              <div className="h-px flex-1 bg-gray-200" />
              <span className="text-sm text-gray-400">OR</span>
              <div className="h-px flex-1 bg-gray-200" />
            </div>

            {/* Google Register Button */}
            <button
              type="button"
              onClick={handleGoogleRegister}
              disabled={googleLoading}
              className="flex w-full items-center justify-center gap-3 rounded-xl border border-gray-200 bg-white py-3.5 font-semibold text-gray-700 transition hover:bg-gray-50 hover:border-green-300 disabled:cursor-not-allowed disabled:opacity-60"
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

            {/* Login Link */}
            <p className="mt-7 text-center text-sm text-gray-600">
              Already have an account?{" "}
              <Link
                href="/login"
                className="font-bold text-green-600 hover:text-green-700 hover:underline"
              >
                Login
              </Link>
            </p>

            <p className="mt-6 text-center text-xs leading-5 text-gray-400">
              By creating an account, you agree to use GreenBasket responsibly.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
