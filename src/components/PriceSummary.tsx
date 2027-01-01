import { summarize } from "@/lib/pricing";

export default function PriceSummary({
  items,
}: {
  items: Parameters<typeof summarize>[0];
}) {
  const { subtotal, discount, delivery, total } = summarize(items);

  return (
    <div className="mt-4 space-y-3 text-gray-600">
      <div className="flex justify-between">
        <span>Subtotal</span>
        <span>৳{subtotal.toFixed(2)}</span>
      </div>
      <div className="flex justify-between">
        <span>Discount</span>
        <span className="text-red-500">−৳{discount.toFixed(2)}</span>
      </div>
      <div className="flex justify-between">
        <span>Delivery Charge</span>
        <span>৳{delivery.toFixed(2)}</span>
      </div>
      <div className="flex justify-between border-t pt-3 text-lg font-bold text-gray-900">
        <span>Payable Amount</span>
        <span className="text-green-700">৳{total.toFixed(2)}</span>
      </div>
    </div>
  );
}
