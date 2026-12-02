import { mascots as defaultMascots, RARITY_WEIGHTS } from "../data/mascots.js";

export const EUROS_PER_TIER = 10;
export const CARDS_PER_TIER = 2;

/** 2 cards per full 10 EUR of the order total (tax included). */
export function boosterCardCount(total) {
  if (!Number.isFinite(total) || total <= 0) return 0;
  // Round to cents first so 29.999999 from float math does not lose a tier.
  const cents = Math.round(total * 100);
  return Math.floor(cents / (EUROS_PER_TIER * 100)) * CARDS_PER_TIER;
}

/** Euros still missing to reach the next booster tier (0 < result <= 10). */
export function eurosToNextTier(total) {
  const cents = Math.round(Math.max(total, 0) * 100);
  const step = EUROS_PER_TIER * 100;
  return (step - (cents % step)) / 100;
}

/** Weighted draw of one mascot. `rng` returns a number in [0, 1). */
export function drawCard(rng = Math.random, pool = defaultMascots) {
  const weightOf = (m) => RARITY_WEIGHTS[m.rarity] ?? 0;
  const totalWeight = pool.reduce((sum, m) => sum + weightOf(m), 0);
  let roll = rng() * totalWeight;
  for (const mascot of pool) {
    roll -= weightOf(mascot);
    if (roll < 0) return mascot;
  }
  return pool[pool.length - 1];
}

export function drawCards(count, rng = Math.random, pool = defaultMascots) {
  return Array.from({ length: count }, () => drawCard(rng, pool));
}
