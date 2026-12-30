import Link from "next/link";
import { Eye } from "lucide-react";

export type Product = {
  _id: string;
  name: string;
  image: string;
  category: string;
  unit: string;
  price: number;
  discount: number;
  stock: number;
  description?: string;
  storeName?: string;
};

export default function ProductCard({ product }: { product: Product }) {
  const finalPrice = product.price - (product.price * product.discount) / 100;

  return (
    <div className="group relative overflow-hidden rounded-md border border-gray-200 bg-white transition duration-300 hover:border-green-500 hover:shadow-md">
      {/* Discount / Stock Badge */}
      {product.discount > 0 && (
        <span className="absolute left-2 top-2 z-10 rounded-sm bg-red-500 px-2 py-1 text-[9px] font-semibold text-white">
          Sale {product.discount}%
        </span>
      )}

      {product.stock <= 0 && (
        <span className="absolute left-2 top-2 z-10 rounded-sm bg-gray-800 px-2 py-1 text-[9px] text-white">
          Out of Stock
        </span>
      )}

      {/* Product Image */}
      <Link
        href={`/shop/${product._id}`}
        className="flex h-36 items-center justify-center overflow-hidden bg-white p-3 sm:h-44"
      >
        <img
          src={product.image}
          alt={product.name}
          className="h-full w-full object-contain transition duration-500 group-hover:scale-110"
        />
      </Link>

      {/* Product Info */}
      <div className="border-t border-gray-100 p-3">
        <p className="text-[9px] text-gray-400">{product.category}</p>

        <Link href={`/shop/${product._id}`}>
          <h3 className="mt-1 truncate text-xs font-medium text-gray-700 hover:text-green-600">
            {product.name}
          </h3>
        </Link>

        <div className="mt-1 flex flex-wrap items-center gap-1">
          <span className="text-xs font-bold text-gray-900">
            ৳{finalPrice.toFixed(2)}
          </span>

          {product.discount > 0 && (
            <span className="text-[9px] text-gray-400 line-through">
              ৳{product.price.toFixed(2)}
            </span>
          )}
        </div>

        <div className="mt-2 flex items-center justify-between">
          <span
            className={`text-[9px] ${
              product.stock > 0 ? "text-green-600" : "text-red-500"
            }`}
          >
            {product.stock > 0 ? "In Stock" : "Out of Stock"}
          </span>

          <Link
            href={`/shop/${product._id}`}
            aria-label={`View ${product.name}`}
            className="rounded-full bg-gray-100 p-1.5 text-gray-500 transition hover:bg-green-600 hover:text-white"
          >
            <Eye size={13} />
          </Link>
        </div>
      </div>
    </div>
  );
}
