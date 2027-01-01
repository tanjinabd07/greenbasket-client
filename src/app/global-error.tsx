"use client";

import "./globals.css";

// root layout-এ error হলে এটা দেখায়
export default function GlobalError({ reset }: { reset: () => void }) {
  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col items-center justify-center bg-white px-4 text-center">
        <h1 className="text-2xl font-bold text-gray-900">Something went wrong</h1>
        <p className="mt-2 text-gray-500">Please try again.</p>
        <div className="mt-6 flex gap-3">
          <button onClick={reset} className="rounded-lg bg-green-600 px-6 py-3 font-semibold text-white">
            Try Again
          </button>
          {/* full reload দরকার, তাই <a> */}
          <a href="/" className="rounded-lg border border-green-600 px-6 py-3 font-semibold text-green-700">
            Go to Homepage
          </a>
        </div>
      </body>
    </html>
  );
}
