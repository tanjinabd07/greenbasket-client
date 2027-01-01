export function Skeleton({ className = "" }: { className?: string }) {
  return <div className={`animate-pulse rounded-xl bg-gray-200/70 ${className}`} />;
}

export function CardsSkeleton({
  count = 6,
  className = "grid-cols-2 xl:grid-cols-3",
  height = "h-64",
}: {
  count?: number;
  className?: string;
  height?: string;
}) {
  return (
    <div role="status" aria-label="Loading" className={`grid gap-4 ${className}`}>
      {Array.from({ length: count }, (_, i) => (
        <Skeleton key={i} className={height} />
      ))}
    </div>
  );
}

export function ListSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div role="status" aria-label="Loading" className="space-y-3 p-4">
      <Skeleton className="h-8 w-48" />
      {Array.from({ length: rows }, (_, i) => (
        <Skeleton key={i} className="h-14" />
      ))}
    </div>
  );
}

export function ProductDetailsSkeleton() {
  return (
    <div role="status" aria-label="Loading" className="mx-auto grid max-w-7xl gap-8 px-4 py-12 lg:grid-cols-2">
      <Skeleton className="h-[350px] sm:h-[520px]" />
      <div className="space-y-5">
        <Skeleton className="h-10 w-3/4" />
        <Skeleton className="h-8 w-1/3" />
        <Skeleton className="h-28" />
        <Skeleton className="h-12 w-1/2" />
      </div>
    </div>
  );
}
