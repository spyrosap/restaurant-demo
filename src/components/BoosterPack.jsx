import { useState } from "react";
import MascotCard from "./MascotCard";

/** Reveals drawn cards one by one. `cards` = [{ mascot, isNew }]. */
export default function BoosterPack({ cards, onDone }) {
  const [revealed, setRevealed] = useState(0);
  const allRevealed = revealed >= cards.length;

  return (
    <div className="booster">
      <h2 className="success-title">Ton booster de Noël 🎅</h2>
      <p className="booster-hint">
        {allRevealed ? `${cards.length} cartes ajoutées à ton album !` : "Clique sur une carte pour la retourner"}
      </p>

      <div className="booster-cards">
        {cards.map((card, i) =>
          i < revealed ? (
            <div key={i} className="booster-slot booster-slot--revealed">
              <MascotCard mascot={card.mascot} badge={card.isNew ? "Nouvelle !" : "Doublon"} />
            </div>
          ) : (
            <button
              key={i}
              type="button"
              className="booster-slot booster-slot--back"
              aria-label={`Retourner la carte ${i + 1}`}
              onClick={() => setRevealed(Math.max(revealed, i + 1))}
            >
              🎁
            </button>
          )
        )}
      </div>

      <div className="modal-actions">
        {!allRevealed && (
          <button type="button" className="modal-btn-secondary" onClick={() => setRevealed(cards.length)}>
            Tout révéler
          </button>
        )}
        <button type="button" className="modal-btn-primary" disabled={!allRevealed} onClick={onDone}>
          Continuer
        </button>
      </div>
    </div>
  );
}
