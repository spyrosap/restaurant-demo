import { mascots } from "../data/mascots.js";

const STORAGE_KEY = "roofood.mascotCollection";

function getStorage() {
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
}

/** Returns `{ [mascotId]: count }`. Never throws, even on corrupted data. */
export function loadCollection(storage = getStorage()) {
  try {
    const parsed = JSON.parse(storage?.getItem(STORAGE_KEY) ?? "{}");
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return {};
    const clean = {};
    for (const [id, count] of Object.entries(parsed)) {
      if (Number.isInteger(count) && count > 0) clean[id] = count;
    }
    return clean;
  } catch {
    return {};
  }
}

export function saveCollection(collection, storage = getStorage()) {
  try {
    storage?.setItem(STORAGE_KEY, JSON.stringify(collection));
  } catch {
    // Storage full or unavailable: the album just won't persist.
  }
}

/** Pure: returns a new collection with the drawn cards added. */
export function addCards(collection, cards) {
  const next = { ...collection };
  for (const card of cards) next[card.id] = (next[card.id] ?? 0) + 1;
  return next;
}

/** Distinct mascots owned. Ids no longer in the pool (older themes) are ignored. */
export function uniqueCount(collection, pool = mascots) {
  return pool.filter((m) => collection[m.id] > 0).length;
}

/** Copies beyond the first: only these can be spent, so the album never shrinks. */
export function spareCount(collection, id) {
  return Math.max((collection[id] ?? 0) - 1, 0);
}

/** Pure: removes one spare copy. Returns the collection unchanged if none is spare. */
export function removeCard(collection, id) {
  if (spareCount(collection, id) === 0) return collection;
  return { ...collection, [id]: collection[id] - 1 };
}
