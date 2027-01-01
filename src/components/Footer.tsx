"use client";

import { Suspense } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ShoppingBasket,
  MapPin,
  Mail,
  Clock,
  Truck,
  ShieldCheck,
  Leaf,
  ChevronRight,
} from "lucide-react";

// যেসব পেজে footer দেখাবে না (dashboard)
const HIDDEN_ROUTES = ["/admin", "/manager", "/dashboard"];

const quickLinks = [
  { label: "Home", href: "/" },
  { label: "Shop", href: "/shop" },
  { label: "Stores", href: "/stores" },
  { label: "My Cart", href: "/cart" },
];

const accountLinks = [
  { label: "Login", href: "/login" },
  { label: "Register", href: "/register" },
  { label: "My Profile", href: "/profile" },
];

const highlights = [
  { icon: Leaf, title: "Fresh Products", text: "Quality groceries every day" },
  { icon: Truck, title: "Fast Delivery", text: "Right to your door" },
  { icon: ShieldCheck, title: "Secure Payment", text: "Protected by Stripe" },
];

// নিজের আসল তথ্য দিন
const CONTACT = {
  address: "Dhaka, Bangladesh",
  email: "support@example.com",
  hours: "Every day, 8 AM - 10 PM",
};

function LinkColumn({
  title,
  links,
}: {
  title: string;
  links: { label: string; href: string }[];
}) {
  return (
    <nav aria-label={title}>
      <h3 className="text-base font-bold text-white">{title}</h3>
      <ul className="mt-4 space-y-3">
        {links.map((link) => (
          <li key={link.href}>
            <Link
              href={link.href}
              className="group inline-flex items-center gap-1 text-sm text-green-100/80 transition hover:text-white"
            >
              <ChevronRight
                size={14}
                className="text-green-400 transition group-hover:translate-x-1"
              />
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

function FooterContent() {
  const pathname = usePathname();

  const hidden = HIDDEN_ROUTES.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`),
  );

  if (hidden) return null;

  return (
    <footer className="bg-[#102c20] text-white">
      {/* Highlights */}
      <div className="border-b border-white/10">
        <div className="mx-auto grid max-w-6xl gap-6 px-4 py-8 sm:grid-cols-3 sm:px-6 lg:px-12">
          {highlights.map(({ icon: Icon, title, text }) => (
            <div key={title} className="flex items-center gap-4">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white/10 text-green-300">
                <Icon size={22} />
              </span>
              <div>
                <p className="text-sm font-bold text-white">{title}</p>
                <p className="text-xs text-green-100/70">{text}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Main */}
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-12">
        <div>
          <Link href="/" className="inline-flex items-center gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-green-600 text-white">
              <ShoppingBasket size={24} />
            </span>
            <span className="text-xl font-extrabold text-white">
              GreenBasket
            </span>
          </Link>
          <p className="mt-4 max-w-xs text-sm leading-7 text-green-100/70">
            Freshness at your door. Shop vegetables, fruits and daily essentials
            from the comfort of your home.
          </p>
        </div>

        <LinkColumn title="Quick Links" links={quickLinks} />
        <LinkColumn title="Account" links={accountLinks} />

        <div>
          <h3 className="text-base font-bold text-white">Contact Us</h3>
          <ul className="mt-4 space-y-3 text-sm text-green-100/80">
            <li className="flex items-start gap-3">
              <MapPin size={18} className="shrink-0 text-green-400" />
              {CONTACT.address}
            </li>
            <li className="flex items-start gap-3">
              <Mail size={18} className="shrink-0 text-green-400" />
              <a
                href={`mailto:${CONTACT.email}`}
                className="break-all hover:text-white"
              >
                {CONTACT.email}
              </a>
            </li>
            <li className="flex items-start gap-3">
              <Clock size={18} className="shrink-0 text-green-400" />
              {CONTACT.hours}
            </li>
          </ul>
        </div>
      </div>

      {/* Bottom */}
      <div className="border-t border-white/10 px-4 py-5 text-center text-xs text-green-100/60 sm:px-6 lg:px-12">
        © GreenBasket. All rights reserved.
      </div>
    </footer>
  );
}

export default function Footer() {
  return (
    <Suspense fallback={null}>
      <FooterContent />
    </Suspense>
  );
}
