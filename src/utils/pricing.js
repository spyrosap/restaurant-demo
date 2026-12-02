import { TAX_RATE } from "../data.js";
import { POWERS } from "../data/mascots.js";
import { cartSubtotal } from "./cartQuantity.js";

const round2 = (n) => Math.round(n * 100) / 100;

/** Discount (in EUR) a power would give on this cart, before capping. */
function powerDiscount(cart, subtotal, power) {
  if (power.type === "percent") return round2((subtotal * power.value) / 100);
  if (power.type === "freeDessert") {
    const prices = cart.filter((item) => item.category === "Desserts").map((item) => item.price);
    return prices.length ? Math.min(...prices) : 0;
  }
  return 0;
}

/**
 * Totals for a cart with an optional mascot card played.
 * `applicable` is false when a card is played but gives nothing (e.g. no dessert in the cart).
 * Tax is computed on the discounted subtotal.
 */
export function cartTotals(cart, mascot = null) {
  const subtotal = round2(cartSubtotal(cart));
  const power = mascot ? POWERS[mascot.rarity] : null;
  const discount = power ? Math.min(powerDiscount(cart, subtotal, power), subtotal) : 0;
  const discountedSubtotal = round2(subtotal - discount);
  const tax = round2(discountedSubtotal * TAX_RATE);
  return {
    subtotal,
    discount,
    discountedSubtotal,
    tax,
    total: round2(discountedSubtotal + tax),
    applicable: !power || discount > 0,
  };
}
