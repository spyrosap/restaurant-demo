import { render, screen, fireEvent, act } from "@testing-library/react";
import { vi } from "vitest";
import PaymentModal from "./PaymentModal";

const cart = [{ id: 1, name: "Bruschetta", price: 10, quantity: 1, emoji: "🍞" }];

function fillCard(expiry = "12/99") {
  fireEvent.click(screen.getByText("Proceed to Payment"));
  fireEvent.change(screen.getByPlaceholderText("Jane Smith"), { target: { value: "Jane" } });
  fireEvent.change(screen.getByPlaceholderText("1234 5678 9012 3456"), { target: { value: "1234567890123456" } });
  fireEvent.change(screen.getByPlaceholderText("MM/YY"), { target: { value: expiry } });
  fireEvent.change(screen.getByPlaceholderText("123"), { target: { value: "123" } });
}

const payButton = () => screen.getByRole("button", { name: /^Pay €/ });

describe("Fermeture après paiement réussi", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("vide le panier quand on clique à l'extérieur de la fenêtre de succès", () => {
    const onClose = vi.fn();
    const onSuccess = vi.fn();
    const { container } = render(<PaymentModal cart={cart} onClose={onClose} onSuccess={onSuccess} />);

    fillCard();
    fireEvent.click(payButton());
    act(() => vi.advanceTimersByTime(2100));
    expect(screen.getByText("Payment Successful!")).toBeTruthy();

    fireEvent.click(container.querySelector(".modal-overlay"));
    expect(onSuccess).toHaveBeenCalledTimes(1);
  });

  it("ne vide pas le panier si on annule avant de payer", () => {
    const onClose = vi.fn();
    const onSuccess = vi.fn();
    const { container } = render(<PaymentModal cart={cart} onClose={onClose} onSuccess={onSuccess} />);

    fireEvent.click(container.querySelector(".modal-overlay"));
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(onSuccess).not.toHaveBeenCalled();
  });
});

describe("Validation de la date d'expiration", () => {
  it.each(["99/99", "00/30", "13/30", "01/20"])("refuse %s", (expiry) => {
    render(<PaymentModal cart={cart} onClose={() => {}} onSuccess={() => {}} />);
    fillCard(expiry);
    expect(payButton().disabled).toBe(true);
  });

  it("accepte une date valide dans le futur", () => {
    render(<PaymentModal cart={cart} onClose={() => {}} onSuccess={() => {}} />);
    fillCard("12/99");
    expect(payButton().disabled).toBe(false);
  });

  it("accepte le mois en cours", () => {
    const now = new Date();
    const mm = String(now.getMonth() + 1).padStart(2, "0");
    const yy = String(now.getFullYear()).slice(-2);
    render(<PaymentModal cart={cart} onClose={() => {}} onSuccess={() => {}} />);
    fillCard(`${mm}/${yy}`);
    expect(payButton().disabled).toBe(false);
  });
});

describe("Messages d'erreur du formulaire de carte", () => {
  function openCard() {
    render(<PaymentModal cart={cart} onClose={() => {}} onSuccess={() => {}} />);
    fireEvent.click(screen.getByText("Proceed to Payment"));
  }
  const type = (placeholder, value) =>
    fireEvent.change(screen.getByPlaceholderText(placeholder), { target: { value } });

  it("n'affiche aucune erreur sur un formulaire vierge", () => {
    openCard();
    expect(screen.queryAllByRole("alert")).toHaveLength(0);
  });

  it("signale un mois invalide dès la saisie", () => {
    openCard();
    type("MM/YY", "13");
    expect(screen.getByRole("alert").textContent).toBe("Invalid month");
    expect(screen.getByPlaceholderText("MM/YY").getAttribute("aria-invalid")).toBe("true");
  });

  it("signale une carte expirée dès que la date est complète", () => {
    openCard();
    type("MM/YY", "0120");
    expect(screen.getByRole("alert").textContent).toBe("Card expired");
  });

  it("n'affiche pas d'erreur pendant la saisie d'une date encore incomplète mais plausible", () => {
    openCard();
    type("MM/YY", "1");
    expect(screen.queryAllByRole("alert")).toHaveLength(0);
  });

  it("n'affiche pas d'erreur pour une date valide", () => {
    openCard();
    type("MM/YY", "1299");
    expect(screen.queryAllByRole("alert")).toHaveLength(0);
  });

  it("demande une date complète quand on quitte le champ trop tôt", () => {
    openCard();
    type("MM/YY", "12");
    fireEvent.blur(screen.getByPlaceholderText("MM/YY"));
    expect(screen.getByRole("alert").textContent).toBe("Enter a valid date (MM/YY)");
  });

  it("signale un numéro de carte incomplet quand on quitte le champ", () => {
    openCard();
    type("1234 5678 9012 3456", "1234");
    fireEvent.blur(screen.getByPlaceholderText("1234 5678 9012 3456"));
    expect(screen.getByRole("alert").textContent).toBe("Card number must be 16 digits");
  });

  it("signale un CVV trop court quand on quitte le champ", () => {
    openCard();
    type("123", "12");
    fireEvent.blur(screen.getByPlaceholderText("123"));
    expect(screen.getByRole("alert").textContent).toBe("CVV must be 3 or 4 digits");
  });

  it("signale un nom vide quand on quitte le champ", () => {
    openCard();
    fireEvent.blur(screen.getByPlaceholderText("Jane Smith"));
    expect(screen.getByRole("alert").textContent).toBe("Name is required");
  });

  it("fait disparaître l'erreur une fois corrigée", () => {
    openCard();
    type("MM/YY", "13");
    expect(screen.getByRole("alert")).toBeTruthy();
    type("MM/YY", "12");
    expect(screen.queryAllByRole("alert")).toHaveLength(0);
  });
});
