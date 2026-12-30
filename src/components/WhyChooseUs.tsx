const benefits = [
  {
    icon: "🥬",
    title: "Fresh & Quality Products",
    desc: "Every item is hand-picked from trusted farms and checked for freshness before it reaches you.",
  },
  {
    icon: "💰",
    title: "Affordable Prices",
    desc: "Fair everyday prices, regular discounts and special offers that keep your grocery bill low.",
  },
  {
    icon: "🚚",
    title: "Fast Home Delivery",
    desc: "Order from your phone and get your groceries delivered to your doorstep, right on time.",
  },
  {
    icon: "🔒",
    title: "Secure Payment System",
    desc: "Pay online safely or choose cash on delivery. Your payment details are always protected.",
  },
];

export default function WhyChooseUs() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
      <div className="mb-10 text-center">
        <h2 className="text-2xl font-semibold text-[#1A1A1A] sm:text-3xl">
          Why Choose GreenBasket?
        </h2>
        <p className="mx-auto mt-2 max-w-lg text-sm text-gray-500">
          We make grocery shopping simple, fresh and stress-free.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 min-[540px]:grid-cols-2 lg:grid-cols-4">
        {benefits.map((b) => (
          <div
            key={b.title}
            className="group rounded-xl border border-gray-200 bg-white p-6 text-center transition hover:-translate-y-1 hover:border-[#00B207] hover:shadow-lg"
          >
            <span className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-[#E6F7E7] text-3xl transition group-hover:scale-110 group-hover:bg-[#00B207]">
              {b.icon}
            </span>
            <h3 className="font-semibold text-[#1A1A1A]">{b.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-gray-500">
              {b.desc}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
