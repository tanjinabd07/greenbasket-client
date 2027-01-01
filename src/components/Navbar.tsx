"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ShoppingBasket,
  ShoppingCart,
  Menu,
  X,
  UserRound,
  ChevronDown,
  LogOut,
  LayoutDashboard,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import toast from "react-hot-toast";

type NavbarProps = {
  cartCount?: number;
};

export default function Navbar({
  cartCount: initialCartCount = 0,
}: NavbarProps) {
  const { user, loading, logout } = useAuth();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  // Refresh হলে initial value 0 থাকবে
  const [cartCount, setCartCount] = useState(0);

  // Cart update listener
  useEffect(() => {
    const updateCartCount = () => {
      try {
        const raw = localStorage.getItem("greenbasket_cart");
        const cart = raw ? JSON.parse(raw) : [];

        const total = cart.reduce(
          (sum: number, item: { qty?: number }) =>
            sum + (Number(item.qty) || 0),
          0,
        );

        setCartCount(total);
      } catch (error) {
        console.error("Cart count update failed:", error);
        setCartCount(0);
      }
    };

    updateCartCount();

    // Add to Cart হলে count update হবে
    window.addEventListener("cart:updated", updateCartCount);

    return () => {
      window.removeEventListener("cart:updated", updateCartCount);
    };
  }, []);

  const dashboardLink =
    user?.role === "admin"
      ? "/admin"
      : user?.role === "manager"
        ? "/manager"
        : "/dashboard/customer";

  const navLinks = [
    { name: "Home", href: "/" },
    { name: "Shop", href: "/shop" },
    { name: "Stores", href: "/stores" },
  ];

  const handleLogout = async () => {
    try {
      await logout();

      setProfileOpen(false);
      setMobileMenuOpen(false);

      toast.success("Logged out successfully!");
    } catch (error) {
      console.error("Logout failed:", error);
      toast.error("Logout failed. Please try again.");
    }
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-green-100 bg-white shadow-sm">
      <nav className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-green-600 text-white">
            <ShoppingBasket size={27} />
          </div>

          <div>
            <h1 className="text-xl font-extrabold tracking-tight text-green-800">
              GreenBasket
            </h1>
            <p className="text-[10px] font-medium tracking-wider text-gray-500">
              FRESHNESS AT YOUR DOOR
            </p>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden items-center gap-8 md:flex">
          {navLinks.map((link) => (
            <Link
              key={link.name}
              href={link.href}
              className="font-semibold text-gray-700 transition hover:text-green-600"
            >
              {link.name}
            </Link>
          ))}
        </div>

        {/* Desktop Right Side */}
        <div className="hidden items-center gap-5 md:flex">
          {!loading && !user && (
            <>
              <Link
                href="/login"
                className="font-semibold text-gray-700 transition hover:text-green-600"
              >
                Login
              </Link>

              <Link
                href="/register"
                className="rounded-lg bg-green-600 px-6 py-3 font-semibold text-white shadow-sm transition hover:bg-green-700"
              >
                Register
              </Link>
            </>
          )}

          {!loading && user && (
            <>
              {/* Cart */}
              <Link
                href="/cart"
                aria-label={`Shopping cart with ${cartCount} items`}
                className="relative rounded-full p-2 text-gray-700 transition hover:bg-green-50 hover:text-green-600"
              >
                <ShoppingCart size={23} />

                {cartCount > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-green-600 px-1 text-xs font-bold text-white">
                    {cartCount}
                  </span>
                )}
              </Link>

              {/* Dashboard */}
              <Link
                href={dashboardLink}
                className="flex items-center gap-2 font-semibold text-gray-700 transition hover:text-green-600"
              >
                <LayoutDashboard size={19} />
                Dashboard
              </Link>

              {/* Profile Dropdown */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setProfileOpen((prev) => !prev)}
                  className="flex items-center gap-2 rounded-full border border-green-100 p-1.5 pr-3 transition hover:bg-green-50"
                >
                  {user.photoURL ? (
                    <img
                      src={user.photoURL}
                      alt={user.name}
                      referrerPolicy="no-referrer"
                      className="h-9 w-9 rounded-full object-cover"
                    />
                  ) : (
                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-green-100 text-green-700">
                      <UserRound size={20} />
                    </div>
                  )}

                  <span className="max-w-24 truncate text-sm font-semibold text-gray-700">
                    {user.name}
                  </span>

                  <ChevronDown size={16} className="text-gray-500" />
                </button>

                {profileOpen && (
                  <div className="absolute right-0 mt-3 w-56 rounded-xl border border-green-100 bg-white p-2 shadow-xl">
                    <div className="border-b border-gray-100 px-3 py-3">
                      <p className="truncate font-semibold text-gray-800">
                        {user.name}
                      </p>

                      <p className="truncate text-xs text-gray-500">
                        {user.email}
                      </p>
                    </div>

                    <Link
                      href="/profile"
                      onClick={() => setProfileOpen(false)}
                      className="block rounded-lg px-3 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-green-50 hover:text-green-700"
                    >
                      My Profile
                    </Link>

                    <button
                      type="button"
                      onClick={handleLogout}
                      className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium text-red-600 transition hover:bg-red-50"
                    >
                      <LogOut size={17} />
                      Logout
                    </button>
                  </div>
                )}
              </div>
            </>
          )}
        </div>

        {/* Mobile Menu Button */}
        <div className="flex items-center gap-3 md:hidden">
          {!loading && user && (
            <Link
              href="/cart"
              aria-label={`Shopping cart with ${cartCount} items`}
              className="relative rounded-full p-2 text-green-700"
            >
              <ShoppingCart size={23} />

              {cartCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-green-600 px-1 text-xs font-bold text-white">
                  {cartCount}
                </span>
              )}
            </Link>
          )}

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            className="rounded-lg p-2 text-green-700 hover:bg-green-50"
          >
            {mobileMenuOpen ? <X size={26} /> : <Menu size={26} />}
          </button>
        </div>
      </nav>

      {/* Mobile Navigation */}
      {mobileMenuOpen && (
        <div className="border-t border-green-100 bg-white px-5 py-5 shadow-lg md:hidden">
          <div className="flex flex-col gap-4">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="font-semibold text-gray-700 hover:text-green-600"
              >
                {link.name}
              </Link>
            ))}

            {!loading && !user && (
              <>
                <Link
                  href="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="font-semibold text-gray-700 hover:text-green-600"
                >
                  Login
                </Link>

                <Link
                  href="/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-lg bg-green-600 px-5 py-3 text-center font-semibold text-white hover:bg-green-700"
                >
                  Register
                </Link>
              </>
            )}

            {!loading && user && (
              <>
                <div className="border-b border-gray-100 pb-3">
                  <p className="font-semibold text-gray-800">{user.name}</p>
                  <p className="text-xs text-gray-500">{user.email}</p>
                </div>

                <Link
                  href={dashboardLink}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-2 font-semibold text-gray-700 hover:text-green-600"
                >
                  <LayoutDashboard size={18} />
                  Dashboard
                </Link>

                <Link
                  href="/profile"
                  onClick={() => setMobileMenuOpen(false)}
                  className="font-semibold text-gray-700 hover:text-green-600"
                >
                  My Profile
                </Link>

                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex items-center gap-2 font-semibold text-red-600"
                >
                  <LogOut size={18} />
                  Logout
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
