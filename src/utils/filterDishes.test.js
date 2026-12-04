import { test } from "node:test";
import assert from "node:assert/strict";
import { filterDishes } from "./filterDishes.js";
import { dishes } from "../data.js";

test("All returns every dish", () => {
  assert.equal(filterDishes(dishes, "All").length, dishes.length);
});

test("a category returns only its dishes", () => {
  const desserts = filterDishes(dishes, "Desserts");
  const expected = dishes.filter((d) => d.category === "Desserts").length;
  assert.ok(desserts.length > 0);
  assert.equal(desserts.length, expected);
  assert.ok(desserts.every((d) => d.category === "Desserts"));
});

test("each category is a subset with no overlap", () => {
  const counts = ["Starters", "Mains", "Desserts"].map((c) => filterDishes(dishes, c).length);
  assert.equal(counts.reduce((a, b) => a + b, 0), dishes.length);
});
