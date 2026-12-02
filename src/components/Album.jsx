import { useEffect } from "react";
import { mascots } from "../data/mascots";
import { uniqueCount } from "../utils/collection";
import MascotCard from "./MascotCard";

export default function Album({ collection, onClose }) {
  useEffect(() => {
    const onKeyDown = (e) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  const owned = uniqueCount(collection);

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal album" role="dialog" aria-modal="true" aria-label="Album" onClick={(e) => e.stopPropagation()}>
        <div className="album-header">
          <h2 className="modal-title">Mon album de Noël</h2>
          <span className="album-progress">{owned}/{mascots.length}</span>
        </div>
        <div className="album-grid">
          {mascots.map((m) => (
            <MascotCard key={m.id} mascot={m} count={collection[m.id]} locked={!collection[m.id]} />
          ))}
        </div>
        <div className="modal-actions">
          <button type="button" className="modal-btn-primary" onClick={onClose}>Fermer</button>
        </div>
      </div>
    </div>
  );
}
