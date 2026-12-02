import { test } from "node:test";
import assert from "node:assert/strict";
import { TAX_RATE, taxLabel } from "./tax.js";

test("label shows the rate actually applied", () => {
  assert.equal(TAX_RATE, 0.2);
  assert.equal(taxLabel(), "Tax (20%)");
});

test("label follows the rate if it changes", () => {
  assert.equal(taxLabel(0.1), "Tax (10%)");
});
