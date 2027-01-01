"use client";

import { useEffect } from "react";
import Link from "next/link";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error;
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="flex min-h-[70vh] flex-col items-center justify-center px-4 text-center">
      <p className="text-6xl">⚠️</p>
      <h1 className="mt-4 text-2xl font-bold text-gray-900">Something went wrong</h1>
      <p className="mt-2 max-w-md text-gray-500">
        An unexpected error occurred. Please try again.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <button onClick={reset} className="rounded-lg bg-green-600 px-6 py-3 font-semibold text-white hover:bg-green-700">
          Try Again
        </button>
        <Link href="/" className="rounded-lg border border-green-600 px-6 py-3 font-semibold text-green-700">
          Go to Homepage
        </Link>
      </div>
    </main>
  );
}
