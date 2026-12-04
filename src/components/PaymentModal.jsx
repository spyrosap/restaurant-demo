import { useState, useEffect, useRef } from "react";
import { TAX_RATE } from "../data";
import { cartTotals } from "../utils/pricing";
import { boosterCardCount, drawCards, eurosToNextTier } from "../utils/booster";
import BoosterPack from "./BoosterPack";

function generateOrderNumber() {
  return "DL-" + Math.floor(10000 + Math.random() * 90000);
}

export default function PaymentModal({ cart, collection, activeCard, onConsumeCard, onCollect, onClose, onSuccess }) {
  // Frozen at open: the card is spent on payment, which must not change the receipt.
  const [appliedCard] = useState(() => (activeCard && cartTotals(cart, activeCard).applicable ? activeCard : null));
  const [{ subtotal, discount, tax, total }] = useState(() => cartTotals(cart, appliedCard));
  const consumedRef = useRef(false);

  const [step, setStep] = useState("summary");
  const [orderNumber] = useState(generateOrderNumber);
  const [orderTime] = useState(() => new Date());
  const [drawn, setDrawn] = useState(null);
  const [packDone, setPackDone] = useState(false);
  const boosterCount = boosterCardCount(total);
  const [form, setForm] = useState({ name: "", number: "", expiry: "", cvv: "" });

  useEffect(() => {
    if (step !== "processing") return;
    const timer = setTimeout(() => setStep("success"), 2000);
    return () => clearTimeout(timer);
  }, [step]);

  useEffect(() => {
    if (step !== "success" || !appliedCard || consumedRef.current) return;
    consumedRef.current = true;
    onConsumeCard(appliedCard.id);
  }, [step, appliedCard, onConsumeCard]);

  function handleOverlayClick() {
    if (step === "processing") return;
    // Once paid, any way of leaving the modal must also empty the cart.
    if (step === "success") onSuccess();
    else onClose();
  }

  function handleNumberChange(e) {
    const digits = e.target.value.replace(/\D/g, "").slice(0, 16);
    const formatted = digits.replace(/(.{4})/g, "$1 ").trim();
    setForm((f) => ({ ...f, number: formatted }));
  }

  function handleExpiryChange(e) {
    const raw = e.target.value.replace(/\D/g, "").slice(0, 4);
    const formatted = raw.length > 2 ? raw.slice(0, 2) + "/" + raw.slice(2) : raw;
    setForm((f) => ({ ...f, expiry: formatted }));
  }

  function openBooster() {
    if (drawn) return;
    const cards = drawCards(boosterCount);
    const seen = new Set();
    const flagged = cards.map((mascot) => {
      const isNew = !collection[mascot.id] && !seen.has(mascot.id);
      seen.add(mascot.id);
      return { mascot, isNew };
    });
    onCollect(cards);
    setDrawn(flagged);
  }

  const canPay =
    form.name.trim() &&
    form.number.replace(/\s/g, "").length === 16 &&
    form.expiry.length === 5 &&
    form.cvv.length >= 3;

  const formattedTime = orderTime.toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <div className="modal-overlay" onClick={handleOverlayClick}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>

        {step === "summary" && (
          <div className="modal-step">
            <h2 className="modal-title">Order Summary</h2>
            <ul className="modal-item-list">
              {cart.map((item, i) => (
                <li key={i} className="modal-item-row">
                  <span className="modal-item-emoji">{item.emoji}</span>
                  <span className="modal-item-name">{item.name}</span>
                  <span className="modal-item-qty">x{item.quantity}</span>
                  <span className="modal-item-price">€{(item.price * item.quantity).toFixed(2)}</span>
                </li>
              ))}
            </ul>
            <div className="modal-totals">
              <div className="modal-totals-row">
                <span>Subtotal</span><span>€{subtotal.toFixed(2)}</span>
              </div>
              {discount > 0 && (
                <div className="modal-totals-row modal-totals-discount">
                  <span>{appliedCard.emoji} {appliedCard.name}</span><span>-€{discount.toFixed(2)}</span>
                </div>
              )}
              <div className="modal-totals-row">
                <span>Tax ({Math.round(TAX_RATE * 100)}%)</span><span>€{tax.toFixed(2)}</span>
              </div>
              <div className="modal-totals-row modal-totals-total">
                <span>Total</span><span>€{total.toFixed(2)}</span>
              </div>
            </div>
            <div className="modal-actions">
              <button className="modal-btn-secondary" onClick={onClose}>Cancel</button>
              <button className="modal-btn-primary" onClick={() => setStep("card")}>
                Proceed to Payment
              </button>
            </div>
          </div>
        )}

        {step === "card" && (
          <div className="modal-step">
            <h2 className="modal-title">Payment Details</h2>
            <div className="card-form">
              <label className="card-label">
                Name on card
                <input
                  className="card-input"
                  type="text"
                  placeholder="Jane Smith"
                  value={form.name}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                />
              </label>
              <label className="card-label">
                Card number
                <input
                  className="card-input"
                  type="text"
                  inputMode="numeric"
                  placeholder="1234 5678 9012 3456"
                  value={form.number}
                  onChange={handleNumberChange}
                />
              </label>
              <div className="card-row">
                <label className="card-label">
                  Expiry
                  <input
                    className="card-input"
                    type="text"
                    inputMode="numeric"
                    placeholder="MM/YY"
                    value={form.expiry}
                    onChange={handleExpiryChange}
                  />
                </label>
                <label className="card-label">
                  CVV
                  <input
                    className="card-input"
                    type="text"
                    inputMode="numeric"
                    placeholder="123"
                    maxLength={4}
                    value={form.cvv}
                    onChange={(e) => setForm((f) => ({ ...f, cvv: e.target.value.replace(/\D/g, "").slice(0, 4) }))}
                  />
                </label>
              </div>
            </div>
            <div className="modal-actions">
              <button className="modal-btn-secondary" onClick={() => setStep("summary")}>Back</button>
              <button
                className="modal-btn-primary"
                disabled={!canPay}
                onClick={() => setStep("processing")}
              >
                Pay €{total.toFixed(2)}
              </button>
            </div>
          </div>
        )}

        {step === "processing" && (
          <div className="modal-step modal-step-centered">
            <div className="spinner" />
            <p className="processing-title">Processing your payment…</p>
            <p className="processing-subtitle">Please do not close this window.</p>
          </div>
        )}

        {step === "success" && drawn && !packDone && (
          <div className="modal-step modal-step-centered">
            <BoosterPack cards={drawn} onDone={() => setPackDone(true)} />
          </div>
        )}

        {step === "success" && (!drawn || packDone) && (
          <div className="modal-step modal-step-centered">
            <div className="success-icon">✓</div>
            <h2 className="success-title">Payment Successful!</h2>
            <p className="success-meta">Order {orderNumber} · {formattedTime}</p>
            <ul className="modal-item-list modal-item-list--receipt">
              {cart.map((item, i) => (
                <li key={i} className="modal-item-row">
                  <span className="modal-item-emoji">{item.emoji}</span>
                  <span className="modal-item-name">{item.name}</span>
                  <span className="modal-item-qty">x{item.quantity}</span>
                  <span className="modal-item-price">€{(item.price * item.quantity).toFixed(2)}</span>
                </li>
              ))}
            </ul>
            <div className="modal-totals">
              <div className="modal-totals-row modal-totals-total">
                <span>Total paid</span><span>€{total.toFixed(2)}</span>
              </div>
            </div>
            {boosterCount > 0 && !drawn && (
              <button className="modal-btn-primary modal-btn-full booster-open-btn" onClick={openBooster}>
                🎁 Ouvrir mon booster de Noël ({boosterCount} cartes)
              </button>
            )}
            {boosterCount === 0 && (
              <p className="booster-teaser">
                Encore €{eurosToNextTier(total).toFixed(2)} de commande pour gagner un booster de Noël !
              </p>
            )}
            <button className="modal-btn-primary modal-btn-full" onClick={onSuccess}>
              Start New Order
            </button>
          </div>
        )}

      </div>
    </div>
  );
}
