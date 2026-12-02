import { test } from "node:test";
import assert from "node:assert/strict";
import { filterDishes } from "./filterDishes.js";
import { dishes } from "../data.js";

test("All returns every dish", () => {
  assert.equal(filterDishes(dishes, "All").length, dishes.length);
});

test("a category returns only its dishes", () => {
  const desserts = filterDishes(dishes, "Desserts");
  assert.deepEqual(desserts.map((d) => d.name), ["Chocolate Lava Cake", "Crème Brûlée", "Tiramisu"]);
});

test("each category is a subset with no overlap", () => {
  const counts = ["Starters", "Mains", "Desserts"].map((c) => filterDishes(dishes, c).length);
  assert.equal(counts.reduce((a, b) => a + b, 0), dishes.length);
});
