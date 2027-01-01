import PaymentNotice from "@/components/PaymentNotice";

export default function PaymentFailPage() {
  return (
    <PaymentNotice
      icon="!"
      title="Payment Failed"
      message="Your payment was not completed. Your cart is still saved, so you can try again."
    />
  );
}
