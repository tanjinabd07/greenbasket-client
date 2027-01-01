// বদলালে backend-এর paymentController.js-ও বদলাতে হবে
export const DELIVERY_CHARGE = 60;

export function summarize(
  items: { price: number; originalPrice?: number; qty: number }[],
) {
  const sum = (pick: (i: (typeof items)[number]) => number) =>
    items.reduce((total, i) => total + Math.round(pick(i) * 100) * i.qty, 0) / 100;

  const payable = sum((i) => i.price);
  const subtotal = sum((i) => i.originalPrice ?? i.price);

  return {
    subtotal,
    discount: subtotal - payable,
    delivery: DELIVERY_CHARGE,
    total: payable + DELIVERY_CHARGE,
  };
}
