import { ShoppingBasket } from "lucide-react";

export default function BrandLoader() {
  return (
    <div role="status" className="flex flex-col items-center gap-4">
      <div className="flex h-20 w-20 animate-bounce items-center justify-center rounded-2xl bg-green-600 text-white shadow-lg">
        <ShoppingBasket size={40} />
      </div>
      <p className="text-2xl font-extrabold text-green-800">GreenBasket</p>
      <p className="animate-pulse text-sm text-gray-500">Loading fresh groceries...</p>
    </div>
  );
}
