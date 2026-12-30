import Link from "next/link";

export default function PaymentSuccessPage() {
  return (
    <main className="min-h-screen flex items-center justify-center bg-green-50 px-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 text-center shadow-lg">
        <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-green-100 text-4xl text-green-600">
          ✓
        </div>

        <h1 className="mb-3 text-3xl font-bold text-green-700">
          Payment Successful!
        </h1>

        <p className="mb-6 text-gray-600">
          Thank you for shopping with GreenBasket. Your payment was successful.
        </p>

        <Link
          href="/shop"
          className="inline-block rounded-lg bg-green-600 px-6 py-3 font-semibold text-white transition hover:bg-green-700"
        >
          Continue Shopping
        </Link>
      </div>
    </main>
  );
}
