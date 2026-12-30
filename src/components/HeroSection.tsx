"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";

type Slide = {
  step: string;
  title: string;
  highlight: string;
  offer: string;
  desc: string;
  note: string;
  image: string;
};

// Slides explain how the grocery ordering service works, step by step.
const slides: Slide[] = [
  {
    step: "Step 1 · Browse & Choose",
    title: "Fresh & Healthy",
    highlight: "Organic Food",
    offer: "Sale up to 30% OFF",
    desc: "Browse hundreds of fresh vegetables, fruits and daily essentials, then pick exactly what you love.",
    note: "Search by category, compare prices, and see what's in season.",
    image: "/hero/slide1.png",
  },
  {
    step: "Step 2 · Add to Cart & Pay",
    title: "Easy Cart &",
    highlight: "Secure Checkout",
    offer: "Free delivery on first order",
    desc: "Add items to your cart, choose a delivery slot and pay securely online or in cash when it arrives.",
    note: "Your order is confirmed instantly with a tracking update.",
    image: "/hero/slide3.jpg",
  },
  {
    step: "Step 3 · Fast Delivery",
    title: "Delivered Fresh to",
    highlight: "Your Doorstep",
    offer: "Same-day delivery available",
    desc: "We pack your groceries with care and deliver them fresh to your door, right on time.",
    note: "Track your rider live and enjoy your fresh groceries.",
    image: "/hero/slide2.jpg",
  },
];

const SLIDE_MS = 800;

type Mode = "idle" | "enter" | "exit";

function SlideView({
  slide,
  mode,
  dir,
  priority,
}: {
  slide: Slide;
  mode: Mode;
  dir: 1 | -1;
  priority?: boolean;
}) {
  // dir = 1  -> new slide comes from the right, old one leaves to the left
  // dir = -1 -> new slide comes from the left, old one leaves to the right
  const anim =
    mode === "enter"
      ? dir === 1
        ? "hero-enter-right"
        : "hero-enter-left"
      : mode === "exit"
        ? dir === 1
          ? "hero-exit-left"
          : "hero-exit-right"
        : "";

  return (
    <div
      className={`${anim} ${
        mode === "exit" ? "absolute inset-0" : "relative"
      } grid min-h-[480px] items-center gap-6 px-6 py-10 will-change-transform md:min-h-[420px] md:grid-cols-2 md:px-20 md:py-12`}
      aria-hidden={mode === "exit"}
    >
      {/* decorative leaves (move together with the slide) */}
      <span className="hero-leaf pointer-events-none absolute -top-2 left-8 text-4xl opacity-70">
        🍃
      </span>
      <span className="hero-leaf pointer-events-none absolute right-6 top-4 text-5xl opacity-70">
        🌿
      </span>
      <span className="hero-leaf pointer-events-none absolute bottom-3 right-1/3 text-3xl opacity-60">
        🍃
      </span>

      {/* visual */}
      <div className="order-1 flex justify-center">
        <Image
          src={slide.image}
          alt={`${slide.title} ${slide.highlight}`}
          width={520}
          height={420}
          priority={priority}
          className="hero-float h-auto w-full max-w-[280px] object-contain sm:max-w-[360px] md:max-w-[460px]"
        />
      </div>

      {/* text */}
      <div className="order-2 text-center md:text-left">
        <p className="text-xs font-semibold uppercase tracking-wide text-[#00B207]">
          {slide.step}
        </p>
        <h1 className="mt-2 text-4xl font-bold leading-tight text-[#1A1A1A] sm:text-5xl lg:text-6xl">
          {slide.title}
          <br />
          {slide.highlight}
        </h1>
        <p className="mt-4 text-xl font-medium text-[#1A1A1A] sm:text-2xl">
          {slide.offer.split(" ").slice(0, -2).join(" ")}{" "}
          <span className="text-[#FF8A00]">
            {slide.offer.split(" ").slice(-2).join(" ")}
          </span>
        </p>
        <p className="mx-auto mt-3 max-w-md text-sm text-gray-600 md:mx-0">
          {slide.desc}
        </p>
        <p className="mx-auto mt-1 max-w-md text-xs text-gray-500 md:mx-0">
          {slide.note}
        </p>
        <div className="mt-6">
          <Link
            href="/products"
            tabIndex={mode === "exit" ? -1 : 0}
            className="inline-flex items-center gap-2 rounded-full bg-[#00B207] px-8 py-3 text-sm font-semibold text-white shadow-md transition hover:-translate-y-0.5 hover:bg-[#009a06] hover:shadow-lg"
          >
            Shop now <span aria-hidden>→</span>
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function HeroSection() {
  const [view, setView] = useState<{
    active: number;
    prev: number | null;
    dir: 1 | -1;
  }>({ active: 0, prev: null, dir: 1 });
  const [paused, setPaused] = useState(false);

  const goTo = useCallback((index: number, dir: 1 | -1) => {
    setView((v) =>
      v.active === index ? v : { active: index, prev: v.active, dir },
    );
  }, []);

  const next = useCallback(
    () => goTo((view.active + 1) % slides.length, 1),
    [goTo, view.active],
  );
  const prev = useCallback(
    () => goTo((view.active - 1 + slides.length) % slides.length, -1),
    [goTo, view.active],
  );

  // remove the outgoing slide once its animation is done
  useEffect(() => {
    if (view.prev === null) return;
    const t = setTimeout(
      () => setView((v) => ({ ...v, prev: null })),
      SLIDE_MS + 50,
    );
    return () => clearTimeout(t);
  }, [view.prev, view.active]);

  // autoplay
  useEffect(() => {
    if (paused) return;
    const timer = setInterval(next, 5500);
    return () => clearInterval(timer);
  }, [paused, next]);

  return (
    <section
      className="relative mx-auto my-4 w-full max-w-7xl overflow-hidden rounded-xl bg-[#EDF2EE]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      aria-roledescription="carousel"
      aria-label="How GreenBasket works"
    >
      <style>{`
        @keyframes hero-enter-right { from { transform: translate3d(100%,0,0); } to { transform: translate3d(0,0,0); } }
        @keyframes hero-enter-left  { from { transform: translate3d(-100%,0,0); } to { transform: translate3d(0,0,0); } }
        @keyframes hero-exit-left   { from { transform: translate3d(0,0,0); } to { transform: translate3d(-100%,0,0); } }
        @keyframes hero-exit-right  { from { transform: translate3d(0,0,0); } to { transform: translate3d(100%,0,0); } }
        @keyframes hero-float { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-12px); } }
        @keyframes hero-leaf { 0%,100% { transform: rotate(-8deg) translateY(0); } 50% { transform: rotate(8deg) translateY(10px); } }
        .hero-enter-right { animation: hero-enter-right ${SLIDE_MS}ms cubic-bezier(.65,0,.35,1) both; }
        .hero-enter-left  { animation: hero-enter-left  ${SLIDE_MS}ms cubic-bezier(.65,0,.35,1) both; }
        .hero-exit-left   { animation: hero-exit-left   ${SLIDE_MS}ms cubic-bezier(.65,0,.35,1) both; }
        .hero-exit-right  { animation: hero-exit-right  ${SLIDE_MS}ms cubic-bezier(.65,0,.35,1) both; }
        .hero-float { animation: hero-float 3.5s ease-in-out infinite; }
        .hero-leaf  { animation: hero-leaf 6s ease-in-out infinite; }
        @media (prefers-reduced-motion: reduce) {
          .hero-enter-right, .hero-enter-left, .hero-exit-left, .hero-exit-right,
          .hero-float, .hero-leaf { animation: none; }
        }
      `}</style>

      {/* outgoing slide (absolute) + incoming slide (in flow) */}
      {view.prev !== null && (
        <SlideView
          key={`p-${view.prev}`}
          slide={slides[view.prev]}
          mode="exit"
          dir={view.dir}
        />
      )}
      <SlideView
        key={`c-${view.active}`}
        slide={slides[view.active]}
        mode={view.prev !== null ? "enter" : "idle"}
        dir={view.dir}
        priority
      />

      {/* arrows */}
      <button
        onClick={prev}
        aria-label="Previous slide"
        className="absolute left-3 top-1/2 z-10 hidden h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white shadow transition hover:scale-110 sm:flex"
      >
        ←
      </button>
      <button
        onClick={next}
        aria-label="Next slide"
        className="absolute right-3 top-1/2 z-10 hidden h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white shadow transition hover:scale-110 sm:flex"
      >
        →
      </button>

      {/* dots */}
      <div className="absolute bottom-4 left-1/2 z-10 flex -translate-x-1/2 gap-2">
        {slides.map((_, i) => (
          <button
            key={i}
            onClick={() => goTo(i, i > view.active ? 1 : -1)}
            aria-label={`Go to slide ${i + 1}`}
            className={`h-2 rounded-full transition-all duration-300 ${
              i === view.active ? "w-6 bg-[#00B207]" : "w-2 bg-gray-300"
            }`}
          />
        ))}
      </div>
    </section>
  );
}
