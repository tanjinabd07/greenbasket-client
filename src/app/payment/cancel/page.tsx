"use client";

import { Suspense, useEffect, useRef } from "react";
import { useSearchParams } from "next/navigation";
import PaymentNotice from "@/components/PaymentNotice";
import { api } from "@/lib/manager";

function CancelOrder() {
  const orderId = useSearchParams().get("order_id");
  const sent = useRef(false);

  useEffect(() => {
    if (!orderId || sent.current) return;
    sent.current = true;

    api(`/api/customer/orders/${orderId}/cancel`, "POST").catch((error) =>
      console.error("Order cancel failed:", error),
    );
  }, [orderId]);

  return null;
}

export default function PaymentCancelPage() {
  return (
    <>
      <Suspense fallback={null}>
        <CancelOrder />
      </Suspense>
      <PaymentNotice
        icon="×"
        title="Payment Cancelled"
        message="You cancelled the payment. Your cart is still saved."
      />
    </>
  );
}
