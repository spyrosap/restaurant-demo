import { useState, useEffect } from "react";
import { TAX_RATE } from "../constants";

function generateOrderNumber() {
  return "DL-" + Math.floor(10000 + Math.random() * 90000);
}

// Returns an error message, or "" when the expiry is valid (or still being typed).
// `touched` also flags an incomplete value once the user has left the field.
function getExpiryError(expiry, touched) {
  const digits = expiry.replace(/\D/g, "");
  if (digits.length >= 2) {
    const month = Number(digits.slice(0, 2));
    if (month < 1 || month > 12) return "Invalid month";
  }
  if (expiry.length === 5) {
    const month = Number(expiry.slice(0, 2));
    const year = 2000 + Number(expiry.slice(3));
    const now = new Date();
    // A card is valid through the last day of its expiry month.
    const valid = year > now.getFullYear() || (year === now.getFullYear() && month >= now.getMonth() + 1);
    return valid ? "" : "Card expired";
  }
  return touched ? "Enter a valid date (MM/YY)" : "";
}

function FieldError({ message }) {
  return message ? (
    <span className="card-error" role="alert">
      {message}
    </span>
  ) : null;
}

export default function PaymentModal({ cart, onClose, onSuccess }) {
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const tax = subtotal * TAX_RATE;
  const total = subtotal + tax;

  const [step, setStep] = useState("summary");
  const [orderNumber] = useState(generateOrderNumber);
  const [orderTime] = useState(() => new Date());
  const [form, setForm] = useState({ name: "", number: "", expiry: "", cvv: "" });

  useEffect(() => {
    if (step !== "processing") return;
    const timer = setTimeout(() => setStep("success"), 2000);
    return () => clearTimeout(timer);
  }, [step]);

  function handleOverlayClick() {
    if (step === "success") onSuccess();
    else if (step !== "processing") onClose();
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

  const [touched, setTouched] = useState({});
  const touch = (field) => setTouched((t) => ({ ...t, [field]: true }));

  const errors = {
    name: touched.name && !form.name.trim() ? "Name is required" : "",
    number:
      touched.number && form.number.replace(/\s/g, "").length !== 16 ? "Card number must be 16 digits" : "",
    expiry: getExpiryError(form.expiry, touched.expiry),
    cvv: touched.cvv && form.cvv.length < 3 ? "CVV must be 3 or 4 digits" : "",
  };

  const canPay =
    form.name.trim() &&
    form.number.replace(/\s/g, "").length === 16 &&
    form.expiry.length === 5 &&
    !getExpiryError(form.expiry, false) &&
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
              <div className="modal-totals-row">
                <span>Tax ({TAX_RATE * 100}%)</span><span>€{tax.toFixed(2)}</span>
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
                  className={`card-input${errors.name ? " card-input--invalid" : ""}`}
                  type="text"
                  placeholder="Jane Smith"
                  aria-invalid={!!errors.name}
                  value={form.name}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                  onBlur={() => touch("name")}
                />
                <FieldError message={errors.name} />
              </label>
              <label className="card-label">
                Card number
                <input
                  className={`card-input${errors.number ? " card-input--invalid" : ""}`}
                  type="text"
                  inputMode="numeric"
                  placeholder="1234 5678 9012 3456"
                  aria-invalid={!!errors.number}
                  value={form.number}
                  onChange={handleNumberChange}
                  onBlur={() => touch("number")}
                />
                <FieldError message={errors.number} />
              </label>
              <div className="card-row">
                <label className="card-label">
                  Expiry
                  <input
                    className={`card-input${errors.expiry ? " card-input--invalid" : ""}`}
                    type="text"
                    inputMode="numeric"
                    placeholder="MM/YY"
                    aria-invalid={!!errors.expiry}
                    value={form.expiry}
                    onChange={handleExpiryChange}
                    onBlur={() => touch("expiry")}
                  />
                  <FieldError message={errors.expiry} />
                </label>
                <label className="card-label">
                  CVV
                  <input
                    className={`card-input${errors.cvv ? " card-input--invalid" : ""}`}
                    type="text"
                    inputMode="numeric"
                    placeholder="123"
                    maxLength={4}
                    aria-invalid={!!errors.cvv}
                    value={form.cvv}
                    onChange={(e) => setForm((f) => ({ ...f, cvv: e.target.value.replace(/\D/g, "").slice(0, 4) }))}
                    onBlur={() => touch("cvv")}
                  />
                  <FieldError message={errors.cvv} />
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

        {step === "success" && (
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
            <button className="modal-btn-primary modal-btn-full" onClick={onSuccess}>
              Start New Order
            </button>
          </div>
        )}

      </div>
    </div>
  );
}
