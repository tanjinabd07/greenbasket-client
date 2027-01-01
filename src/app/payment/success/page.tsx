"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import PaymentNotice from "@/components/PaymentNotice";
import { api } from "@/lib/manager";

function Result() {
  const params = useSearchParams();
  const sessionId = params.get("session_id");
  const codOrder = params.get("order");
  const router = useRouter();
  const [state, setState] = useState<"checking" | "paid" | "unknown">(
    "checking",
  );
  const [orderNumber, setOrderNumber] = useState("");

  useEffect(() => {
    let stopped = false;

    const check = async () => {
      // session তৈরি হতে একটু সময় লাগতে পারে, তাই কয়েকবার চেষ্টা
      for (let i = 0; i < 5 && sessionId && !stopped; i++) {
        try {
          const data = await api<{
            paymentStatus: string;
            orderNumber: string;
          }>(`/api/customer/payments/${sessionId}`);
          if (stopped) return;

          if (data.paymentStatus === "paid") {
            localStorage.removeItem("greenbasket_cart");
            window.dispatchEvent(new Event("cart:updated"));
            setOrderNumber(data.orderNumber);
            setState("paid");
            return;
          }
          if (data.paymentStatus === "failed") {
            router.replace("/payment/fail");
            return;
          }
        } catch (error) {
          console.error("Payment check failed:", error);
        }
        await new Promise((resolve) => setTimeout(resolve, 2000));
      }
      if (!stopped) setState("unknown");
    };

    void check();
    return () => {
      stopped = true;
    };
  }, [sessionId, router]);

  if (codOrder) {
    return (
      <PaymentNotice
        icon="✓"
        title="Order Placed!"
        message={`Order ${codOrder} is confirmed. Please pay cash on delivery.`}
      />
    );
  }

  if (state === "paid") {
    return (
      <PaymentNotice
        icon="✓"
        title="Payment Successful!"
        message={`Thank you for your order ${orderNumber}.`}
      />
    );
  }

  return (
    <PaymentNotice
      icon="…"
      title={
        state === "checking"
          ? "Confirming your payment"
          : "Payment not confirmed yet"
      }
      message="Please check My Orders for the latest payment status."
    />
  );
}

export default function PaymentSuccessPage() {
  return (
    <Suspense fallback={null}>
      <Result />
    </Suspense>
  );
}
