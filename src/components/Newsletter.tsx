"use client";

import { useState } from "react";
import { motion } from "framer-motion";

export default function Newsletter() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!email.trim()) return;

    setMessage("Thank you! Your email has been submitted.");
    setEmail("");
  };

  return (
    <section className="bg-white px-4 py-16">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
        className="mx-auto max-w-7xl overflow-hidden rounded-3xl bg-green-700 px-6 py-14 text-center text-white md:px-12"
      >
        <p className="mb-3 font-semibold uppercase tracking-wider text-green-200">
          Stay Connected
        </p>

        <h2 className="text-3xl font-bold md:text-4xl">
          Get Fresh Deals in Your Inbox
        </h2>

        <p className="mx-auto mt-4 max-w-xl text-green-100">
          Subscribe to receive updates about fresh groceries, special offers,
          and exclusive discounts.
        </p>

        <form
          onSubmit={handleSubmit}
          className="mx-auto mt-8 flex max-w-xl flex-col gap-3 sm:flex-row"
        >
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your email address"
            className="min-w-0 flex-1 rounded-full bg-white px-6 py-4 text-gray-900 outline-none focus:ring-2 focus:ring-green-300"
          />

          <motion.button
            type="submit"
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.96 }}
            className="rounded-full bg-yellow-400 px-8 py-4 font-bold text-green-950 transition-colors hover:bg-yellow-300"
          >
            Subscribe
          </motion.button>
        </form>

        {message && (
          <p className="mt-4 text-sm text-green-100" role="status">
            {message}
          </p>
        )}
      </motion.div>
    </section>
  );
}
