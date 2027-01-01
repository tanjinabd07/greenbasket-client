import Link from "next/link";
import { TriangleAlert } from "lucide-react";

export default function LoadError({
  message,
  onRetry,
  backHref = "/",
  backLabel = "Go to Homepage",
}: {
  message: string;
  onRetry?: () => void;
  backHref?: string;
  backLabel?: string;
}) {
  return (
    <div role="alert" className="rounded-2xl border border-red-100 bg-white p-10 text-center">
      <TriangleAlert className="mx-auto text-red-500" size={40} />
      <h2 className="mt-3 text-lg font-bold text-gray-900">Could not load data</h2>
      <p className="mt-1 text-sm text-gray-500">{message}</p>
      <div className="mt-5 flex flex-wrap justify-center gap-3">
        <button
          onClick={onRetry || (() => window.location.reload())}
          className="rounded-lg bg-green-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-green-700"
        >
          Try Again
        </button>
        <Link
          href={backHref}
          className="rounded-lg border border-green-600 px-5 py-2.5 text-sm font-semibold text-green-700"
        >
          {backLabel}
        </Link>
      </div>
    </div>
  );
}
