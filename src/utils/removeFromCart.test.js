import { test } from "node:test";
import assert from "node:assert/strict";
import { removeFromCart } from "./removeFromCart.js";

const burger = { id: 5, name: "Classic Burger", price: 14, quantity: 1 };
const tiramisu = { id: 12, name: "Tiramisu", price: 7, quantity: 1 };

test("removes only the clicked dish", () => {
  assert.deepEqual(removeFromCart([burger, tiramisu], 12), [burger]);
});

test("keeps the cart unchanged for an unknown id", () => {
  assert.deepEqual(removeFromCart([burger, tiramisu], 99), [burger, tiramisu]);
});

test("does not mutate the original cart", () => {
  const cart = [burger, tiramisu];
  removeFromCart(cart, 5);
  assert.equal(cart.length, 2);
});
