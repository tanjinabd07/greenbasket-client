import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-[70vh] flex-col items-center justify-center px-4 text-center">
      <p className="text-7xl font-extrabold text-green-600">404</p>
      <h1 className="mt-4 text-2xl font-bold text-gray-900">Page Not Found</h1>
      <p className="mt-2 max-w-md text-gray-500">
        The page you are looking for does not exist or has been moved.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link href="/" className="rounded-lg bg-green-600 px-6 py-3 font-semibold text-white hover:bg-green-700">
          Go to Homepage
        </Link>
        <Link href="/shop" className="rounded-lg border border-green-600 px-6 py-3 font-semibold text-green-700">
          Browse Products
        </Link>
      </div>
    </main>
  );
}
