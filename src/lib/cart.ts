type CartItem = {
  _id: string;
  name: string;
  price: number;
  qty: number;
};

export function addToCart(item: Omit<CartItem, "qty">, quantity: number = 1) {
  try {
    const raw = localStorage.getItem("greenbasket_cart");
    const cart: CartItem[] = raw ? JSON.parse(raw) : [];

    const qtyToAdd = Math.max(0, Math.floor(quantity));

    if (qtyToAdd === 0) return;

    const found = cart.find((c) => c._id === item._id);

    if (found) {
      found.qty = qtyToAdd;
    } else {
      cart.push({ ...item, qty: qtyToAdd });
    }

    localStorage.setItem("greenbasket_cart", JSON.stringify(cart));
    window.dispatchEvent(new Event("cart:updated"));
  } catch (error) {
    console.error("Failed to update cart:", error);
  }
}
