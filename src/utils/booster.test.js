import { test } from "node:test";
import assert from "node:assert/strict";
import { boosterCardCount, eurosToNextTier, drawCard, drawCards } from "./booster.js";
import { addCards, loadCollection, saveCollection, uniqueCount } from "./collection.js";
import { mascots } from "../data/mascots.js";

function fakeStorage(initial) {
  let value = initial;
  return {
    getItem: () => value,
    setItem: (_key, v) => { value = v; },
    read: () => value,
  };
}

test("boosterCardCount gives 2 cards per full 10 EUR", () => {
  assert.equal(boosterCardCount(0), 0);
  assert.equal(boosterCardCount(9.99), 0);
  assert.equal(boosterCardCount(10), 2);
  assert.equal(boosterCardCount(27), 4);
  assert.equal(boosterCardCount(100), 20);
});

test("boosterCardCount survives floating point noise and bad input", () => {
  assert.equal(boosterCardCount(29.999999999), 6);
  assert.equal(boosterCardCount(NaN), 0);
  assert.equal(boosterCardCount(-5), 0);
});

test("eurosToNextTier", () => {
  assert.equal(eurosToNextTier(0), 10);
  assert.equal(eurosToNextTier(7.5), 2.5);
  assert.equal(eurosToNextTier(10), 10);
});

test("drawCard is weighted by rarity and deterministic with a fixed rng", () => {
  assert.equal(drawCard(() => 0).rarity, "common");
  assert.equal(drawCard(() => 0.999999).rarity, "legendary");
  assert.equal(drawCards(4, () => 0.5).length, 4);
});

test("drawCard only returns known mascots", () => {
  for (let i = 0; i < 200; i++) {
    const card = drawCard();
    assert.ok(mascots.some((m) => m.id === card.id));
  }
});

test("addCards counts duplicates without mutating the input", () => {
  const base = { elf: 1 };
  const next = addCards(base, [mascots[0], mascots[0], mascots[1]]);
  assert.deepEqual(base, { elf: 1 });
  assert.deepEqual(next, { elf: 3, snowman: 1 });
  assert.equal(uniqueCount(next), 2);
});

test("uniqueCount ignores ids from a previous theme", () => {
  assert.equal(uniqueCount({ speedy: 3, elf: 1, santa: 2 }), 2);
});

test("loadCollection tolerates corrupted or invalid storage", () => {
  assert.deepEqual(loadCollection(fakeStorage("{not json")), {});
  assert.deepEqual(loadCollection(fakeStorage("[1,2]")), {});
  assert.deepEqual(loadCollection(fakeStorage(null)), {});
  assert.deepEqual(loadCollection(fakeStorage('{"a":2,"b":-1,"c":"x"}')), { a: 2 });
});

test("saveCollection then loadCollection round-trips", () => {
  const storage = fakeStorage(null);
  saveCollection({ elf: 2 }, storage);
  assert.deepEqual(loadCollection(storage), { elf: 2 });
});
