export function removeFromCart(cart, id) {
  return cart.filter((item) => item.id !== id);
}
