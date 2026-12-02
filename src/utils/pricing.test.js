import { test } from "node:test";
import assert from "node:assert/strict";
import { cartTotals } from "./pricing.js";
import { spareCount, removeCard } from "./collection.js";

const burger = { id: 5, price: 14, category: "Mains", quantity: 1 };
const tiramisu = { id: 12, price: 7, category: "Desserts", quantity: 1 };
const cake = { id: 10, price: 7.5, category: "Desserts", quantity: 2 };

const common = { id: "elf", rarity: "common" };
const rare = { id: "reindeer", rarity: "rare" };
const legendary = { id: "santa", rarity: "legendary" };

test("without a card, totals are subtotal + 20% tax", () => {
  const t = cartTotals([burger]);
  assert.deepEqual(t, { subtotal: 14, discount: 0, discountedSubtotal: 14, tax: 2.8, total: 16.8, applicable: true });
});

test("common card gives 5% off, rounded to the cent", () => {
  const t = cartTotals([burger, tiramisu], common); // 21 -> 1.05
  assert.equal(t.discount, 1.05);
  assert.equal(t.discountedSubtotal, 19.95);
  assert.equal(t.tax, 3.99);
  assert.equal(t.total, 23.94);
});

test("legendary card gives 20% off and tax applies to the discounted subtotal", () => {
  const t = cartTotals([burger], legendary);
  assert.equal(t.discount, 2.8);
  assert.equal(t.discountedSubtotal, 11.2);
  assert.equal(t.tax, 2.24);
  assert.equal(t.total, 13.44);
});

test("rare card offers one unit of the cheapest dessert", () => {
  const t = cartTotals([burger, tiramisu, cake], rare);
  assert.equal(t.discount, 7); // tiramisu, not the 7.50 cake, and only one unit
  assert.equal(t.applicable, true);
});

test("rare card is not applicable without a dessert", () => {
  const t = cartTotals([burger], rare);
  assert.equal(t.discount, 0);
  assert.equal(t.applicable, false);
  assert.equal(t.total, 16.8);
});

test("discount never exceeds the subtotal", () => {
  const t = cartTotals([tiramisu], rare);
  assert.equal(t.discount, 7);
  assert.equal(t.discountedSubtotal, 0);
  assert.equal(t.total, 0);
});

test("empty cart with a card gives nothing", () => {
  assert.equal(cartTotals([], legendary).applicable, false);
});

test("spareCount and removeCard only spend duplicates", () => {
  assert.equal(spareCount({ elf: 3 }, "elf"), 2);
  assert.equal(spareCount({ elf: 1 }, "elf"), 0);
  assert.equal(spareCount({}, "elf"), 0);
  assert.deepEqual(removeCard({ elf: 3 }, "elf"), { elf: 2 });
  const single = { elf: 1 };
  assert.equal(removeCard(single, "elf"), single);
});
