import Link from "next/link";

export default function PaymentNotice({
  icon,
  title,
  message,
}: {
  icon: string;
  title: string;
  message: string;
}) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-green-50 px-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 text-center shadow-lg">
        <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-green-100 text-4xl text-green-600">
          {icon}
        </div>
        <h1 className="mb-3 text-2xl font-bold text-gray-900">{title}</h1>
        <p className="mb-6 text-gray-600">{message}</p>
        <div className="flex flex-wrap justify-center gap-3">
          <Link
            href="/dashboard/customer/orders"
            className="rounded-lg bg-green-600 px-6 py-3 font-semibold text-white hover:bg-green-700"
          >
            My Orders
          </Link>
          <Link
            href="/cart"
            className="rounded-lg border border-green-600 px-6 py-3 font-semibold text-green-700"
          >
            Go to Cart
          </Link>
        </div>
      </div>
    </main>
  );
}
