import { RARITY_LABELS } from "../data/mascots";

export default function MascotCard({ mascot, count, locked = false, badge }) {
  return (
    <div className={`mascot-card mascot-card--${mascot.rarity} ${locked ? "mascot-card--locked" : ""}`}>
      {badge && <span className="mascot-badge">{badge}</span>}
      <span className="mascot-emoji" aria-hidden="true">{locked ? "❓" : mascot.emoji}</span>
      <span className="mascot-name">{locked ? "???" : mascot.name}</span>
      <span className="mascot-rarity">{RARITY_LABELS[mascot.rarity]}</span>
      {!locked && <span className="mascot-blurb">{mascot.blurb}</span>}
      {count > 1 && <span className="mascot-count">x{count}</span>}
    </div>
  );
}
