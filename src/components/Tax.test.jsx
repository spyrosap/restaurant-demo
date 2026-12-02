import { render, screen } from "@testing-library/react";
import Cart from "./Cart";
import PaymentModal from "./PaymentModal";

const cart = [{ id: 1, name: "Bruschetta", price: 10, quantity: 1, emoji: "🍞" }];

describe("Taux de taxe", () => {
  it("affiche le même taux dans le panier et dans le résumé de paiement", () => {
    const { unmount } = render(<Cart cart={cart} onRemove={() => {}} onCheckout={() => {}} />);
    const cartLabel = screen.getByText(/^Tax \(/).textContent;
    unmount();

    render(<PaymentModal cart={cart} onClose={() => {}} onSuccess={() => {}} />);
    const modalLabel = screen.getByText(/^Tax \(/).textContent;

    expect(cartLabel).toBe(modalLabel);
  });

  it("le libellé du panier correspond au montant de taxe calculé", () => {
    render(<Cart cart={cart} onRemove={() => {}} onCheckout={() => {}} />);
    const rate = Number(screen.getByText(/^Tax \(/).textContent.match(/(\d+)%/)[1]) / 100;
    expect(screen.getByText(`€${(10 * rate).toFixed(2)}`)).toBeTruthy();
  });
});
