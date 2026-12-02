export const TAX_RATE = 0.2;

export function computeTotals(cart) {
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const tax = subtotal * TAX_RATE;
  return { subtotal, tax, total: subtotal + tax };
}

export const taxLabel = `Tax (${Math.round(TAX_RATE * 100)}%)`;
