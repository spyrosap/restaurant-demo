export const RARITY_WEIGHTS = { common: 70, rare: 25, legendary: 5 };

export const RARITY_LABELS = { common: "Commune", rare: "Rare", legendary: "Légendaire" };

/** Order bonus granted by a spare copy of a card, by rarity. */
export const POWERS = {
  common: { type: "percent", value: 5 },
  rare: { type: "freeDessert" },
  legendary: { type: "percent", value: 20 },
};

export function describePower(power) {
  if (power.type === "percent") return `-${power.value} % sur la commande`;
  if (power.type === "freeDessert") return "Dessert offert (le moins cher)";
  return "";
}

export const mascots = [
  { id: "elf", name: "Lutin Express", emoji: "🧝", rarity: "common", blurb: "Emballe ta commande en 3 secondes chrono." },
  { id: "snowman", name: "Bonhomme de Neige", emoji: "⛄", rarity: "common", blurb: "Livre les glaces. Évite les radiateurs." },
  { id: "tree", name: "Sapin Pressé", emoji: "🎄", rarity: "common", blurb: "Toujours ponctuel, toujours illuminé." },
  { id: "gift", name: "Paquet Surprise", emoji: "🎁", rarity: "common", blurb: "Personne ne sait ce qu'il y a dedans." },
  { id: "bell", name: "Clochette", emoji: "🔔", rarity: "common", blurb: "Sonne deux fois, jamais plus." },
  { id: "cookie", name: "Biscuit Gourmand", emoji: "🍪", rarity: "common", blurb: "Laissé pour le Père Noël, mangé par le livreur." },
  { id: "reindeer", name: "Renne Turbo", emoji: "🦌", rarity: "rare", blurb: "Le nez rouge, c'est pour le GPS." },
  { id: "mrs-claus", name: "Mère Noël", emoji: "🤶", rarity: "rare", blurb: "Gère la logistique mieux que personne." },
  { id: "candle", name: "Bougie de l'Avent", emoji: "🕯️", rarity: "rare", blurb: "Éclaire les livraisons du 24 au soir." },
  { id: "penguin", name: "Pingouin Polaire", emoji: "🐧", rarity: "rare", blurb: "Glisse sur le verglas, livre à l'heure." },
  { id: "santa", name: "Père Noël Livreur", emoji: "🎅", rarity: "legendary", blurb: "Une tournée mondiale en une nuit. Votre burger, c'est du gâteau." },
  { id: "star", name: "Étoile du Berger", emoji: "🌟", rarity: "legendary", blurb: "Guide chaque livraison jusqu'à votre porte." },
];
