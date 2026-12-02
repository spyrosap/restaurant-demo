import { mascots, POWERS, describePower, RARITY_LABELS } from "../data/mascots";
import { spareCount } from "../utils/collection";
import { cartTotals } from "../utils/pricing";

/** Lets the customer play one spare card on the current order. */
export default function CardPicker({ cart, collection, activeId, onSelect }) {
  const usable = mascots.filter((m) => spareCount(collection, m.id) > 0);

  if (usable.length === 0) {
    return (
      <p className="card-picker-empty">
        🎁 Les doublons de ton album deviennent des bonus de commande !
      </p>
    );
  }

  return (
    <section className="card-picker" aria-label="Utiliser une carte">
      <h3 className="card-picker-title">🎴 Utiliser une carte (1 par commande)</h3>
      <ul className="card-picker-list">
        {usable.map((m) => {
          const selected = activeId === m.id;
          const works = cartTotals(cart, m).applicable;
          return (
            <li key={m.id}>
              <button
                type="button"
                className={`card-option card-option--${m.rarity} ${selected ? "card-option--selected" : ""}`}
                aria-pressed={selected}
                disabled={!works && !selected}
                onClick={() => onSelect(selected ? null : m.id)}
              >
                <span className="card-option-emoji" aria-hidden="true">{m.emoji}</span>
                <span className="card-option-text">
                  <span className="card-option-name">{m.name} · {RARITY_LABELS[m.rarity]}</span>
                  <span className="card-option-power">
                    {describePower(POWERS[m.rarity])}
                    {!works && cart.length > 0 && " — ajoute un dessert"}
                  </span>
                </span>
                <span className="card-option-spare">x{spareCount(collection, m.id)}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
