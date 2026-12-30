"use client";

import { motion } from "framer-motion";

const reviews = [
  {
    name: "Sarah Ahmed",
    role: "Regular Customer",
    review:
      "GreenBasket makes grocery shopping so easy. The products are fresh and delivery is always convenient!",
    rating: 5,
    initial: "S",
  },
  {
    name: "Rakib Hasan",
    role: "Happy Customer",
    review:
      "Great prices, fresh products, and a smooth shopping experience. I really enjoy ordering from GreenBasket.",
    rating: 5,
    initial: "R",
  },
  {
    name: "Nusrat Jahan",
    role: "Regular Customer",
    review:
      "I love the variety of products and the easy ordering process. GreenBasket saves me a lot of time.",
    rating: 5,
    initial: "N",
  },
];

export default function Testimonials() {
  return (
    <section className="bg-white px-4 py-20">
      <div className="mx-auto max-w-7xl">
        <div className="mb-12 text-center">
          <p className="mb-2 font-semibold uppercase tracking-wider text-green-600">
            Testimonials
          </p>

          <h2 className="text-3xl font-bold text-gray-900 md:text-4xl">
            What Our Customers Say
          </h2>

          <p className="mx-auto mt-4 max-w-2xl text-gray-600">
            Discover why customers love shopping with GreenBasket.
          </p>
        </div>

        <div className="grid gap-7 md:grid-cols-2 lg:grid-cols-3">
          {reviews.map((review, index) => (
            <motion.div
              key={review.name}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.15 }}
              whileHover={{ y: -6 }}
              className="rounded-2xl border border-green-100 bg-green-50 p-7 shadow-sm transition-shadow hover:shadow-lg"
            >
              <div className="mb-4 text-lg text-yellow-500">
                {"★".repeat(review.rating)}
              </div>

              <p className="mb-7 leading-7 text-gray-600">
                &ldquo;{review.review}&rdquo;
              </p>

              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-green-600 text-lg font-bold text-white">
                  {review.initial}
                </div>

                <div>
                  <h3 className="font-bold text-gray-900">{review.name}</h3>
                  <p className="text-sm text-gray-500">{review.role}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
