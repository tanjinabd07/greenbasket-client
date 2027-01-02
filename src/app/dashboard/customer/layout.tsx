"use client";

import { Suspense, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  ShoppingCart,
  ClipboardList,
  UserRound,
  Store,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";

const menu = [
  { href: "/dashboard/customer", label: "Overview", icon: LayoutDashboard },
  { href: "/stores", label: "Stores", icon: Store },
  { href: "/cart", label: "My Cart", icon: ShoppingCart },
  {
    href: "/dashboard/customer/orders",
    label: "My Orders",
    icon: ClipboardList,
  },
  { href: "/dashboard/customer/profile", label: "My Profile", icon: UserRound },
];

function Menu() {
  const pathname = usePathname();
  return <MenuLinks active={pathname} />;
}

function MenuLinks({ active }: { active: string }) {
  return (
    <nav className="flex gap-2 overflow-x-auto lg:flex-col">
      {menu.map(({ href, label, icon: Icon }) => (
        <Link
          key={href}
          href={href}
          className={`flex shrink-0 items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition ${
            active === href
              ? "bg-green-600 text-white"
              : "text-gray-600 hover:bg-green-50 hover:text-green-700"
          }`}
        >
          <Icon size={18} />
          {label}
        </Link>
      ))}
    </nav>
  );
}

export default function CustomerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const allowed = user?.role === "customer";

  useEffect(() => {
    if (!loading && !allowed) router.replace(user ? "/" : "/login");
  }, [loading, allowed, user, router]);

  if (!allowed) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center text-gray-500">
        Checking access...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-6 lg:flex-row lg:px-8">
        <aside className="min-w-0 rounded-2xl border border-gray-100 bg-white p-3 shadow-sm lg:w-60 lg:shrink-0 lg:self-start">
          <p className="hidden px-4 pb-3 pt-2 text-xs font-bold uppercase tracking-wider text-green-600 lg:block">
            Customer
          </p>
          <Suspense fallback={<MenuLinks active="" />}>
            <Menu />
          </Suspense>
        </aside>
        <main className="min-w-0 flex-1">
          <Suspense fallback={<p className="p-6 text-gray-500">Loading...</p>}>
            {children}
          </Suspense>
        </main>
      </div>
    </div>
  );
}
