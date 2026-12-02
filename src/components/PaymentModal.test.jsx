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
