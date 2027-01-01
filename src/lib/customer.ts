export type Order = {
  _id: string;
  orderNumber: string;
  storeName: string;
  createdAt: string;
  totalAmount: number;
  paymentStatus: string;
  paymentMethod?: string;
  orderStatus: string;
  canCancel: boolean;
};

export const STATUS_LABELS: Record<string, string> = {
  pending: "Pending",
  confirmed: "Confirmed",
  processing: "Processing",
  ready_for_delivery: "Ready for Delivery",
  out_for_delivery: "Out for Delivery",
  delivered: "Delivered",
  cancelled: "Cancelled",
  payment_failed: "Payment Failed",
  inventory_issue: "Under Review",
};

export const paymentLabel = (status: string) =>
  status === "paid" ? "Paid" : status === "refunded" ? "Refunded" : "Unpaid";
