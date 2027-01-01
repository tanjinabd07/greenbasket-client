import { Order, STATUS_LABELS, paymentLabel } from "@/lib/customer";

export default function OrderTable({
  orders,
  onCancel,
  busyId = "",
}: {
  orders: Order[];
  onCancel?: (order: Order) => void;
  busyId?: string;
}) {
  if (orders.length === 0) {
    return <p className="py-8 text-center text-gray-500">No orders yet.</p>;
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[720px] text-left text-sm">
        <thead className="border-b text-xs uppercase text-gray-400">
          <tr>
            {["Order", "Store", "Date", "Total", "Payment", "Status"].map(
              (h) => (
                <th key={h} className="px-3 py-3">
                  {h}
                </th>
              ),
            )}
            {onCancel && <th className="px-3 py-3">Action</th>}
          </tr>
        </thead>
        <tbody>
          {orders.map((order) => (
            <tr key={order._id} className="border-b border-gray-50">
              <td className="px-3 py-4 font-semibold text-gray-900">
                {order.orderNumber}
              </td>
              <td className="px-3 py-4">{order.storeName}</td>
              <td className="px-3 py-4">
                {new Date(order.createdAt).toLocaleDateString("en-GB")}
              </td>
              <td className="px-3 py-4 font-semibold">
                ৳{order.totalAmount.toFixed(2)}
              </td>
              <td className="px-3 py-4">
                <span
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${
                    order.paymentStatus === "paid"
                      ? "bg-green-100 text-green-700"
                      : "bg-amber-100 text-amber-700"
                  }`}
                >
                  {paymentLabel(order.paymentStatus)}
                  {order.paymentMethod === "cod" && " (COD)"}
                </span>
              </td>
              <td className="px-3 py-4">
                {STATUS_LABELS[order.orderStatus] || order.orderStatus}
              </td>
              {onCancel && (
                <td className="px-3 py-4">
                  {order.canCancel ? (
                    <button
                      onClick={() => onCancel(order)}
                      disabled={busyId === order._id}
                      className="font-semibold text-red-500 hover:text-red-700 disabled:opacity-50"
                    >
                      {busyId === order._id ? "Cancelling..." : "Cancel"}
                    </button>
                  ) : (
                    <span className="text-gray-300">—</span>
                  )}
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
