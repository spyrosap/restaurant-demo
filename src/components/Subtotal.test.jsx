import { render, screen } from "@testing-library/react";
import Cart from "./Cart";
import PaymentModal from "./PaymentModal";

const cart = [
  { id: 1, name: "Bruschetta", price: 10, quantity: 2, emoji: "🍞" },
  { id: 2, name: "Tiramisu", price: 5, quantity: 1, emoji: "☕" },
];

function rowValue(label) {
  return screen.getByText(label).nextElementSibling.textContent;
}

describe("Sous-total avec quantités", () => {
  it("le panier multiplie le prix par la quantité", () => {
    render(<Cart cart={cart} onRemove={() => {}} onCheckout={() => {}} />);
    expect(rowValue("Subtotal")).toBe("€25.00");
    expect(rowValue("Total")).toBe("€30.00");
  });

  it("le résumé de paiement multiplie le prix par la quantité", () => {
    render(<PaymentModal cart={cart} onClose={() => {}} onSuccess={() => {}} />);
    expect(rowValue("Subtotal")).toBe("€25.00");
    expect(rowValue("Total")).toBe("€30.00");
  });
});
