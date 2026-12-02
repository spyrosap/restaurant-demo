import { render, screen, fireEvent, within } from "@testing-library/react";
import App from "./App";

function addDish(name) {
  const card = screen.getByRole("heading", { name }).closest(".dish-card");
  fireEvent.click(within(card).getByRole("button", { name: /add to cart/i }));
}

describe("Suppression d'un article du panier", () => {
  it("retire uniquement l'article cliqué et garde les autres", () => {
    render(<App />);
    addDish("Bruschetta");
    addDish("Tiramisu");

    const cart = document.querySelector(".cart");
    const items = cart.querySelectorAll(".cart-item");
    expect(items).toHaveLength(2);

    fireEvent.click(within(items[0]).getByRole("button", { name: "✕" }));

    const remaining = cart.querySelectorAll(".cart-item");
    expect(remaining).toHaveLength(1);
    expect(within(remaining[0]).getByText("Tiramisu")).toBeTruthy();
    expect(within(cart).queryByText("Bruschetta")).toBeNull();
  });

  it("vide le panier quand on supprime le seul article", () => {
    render(<App />);
    addDish("Bruschetta");
    fireEvent.click(screen.getByRole("button", { name: "✕" }));
    expect(screen.getByText("No items yet.")).toBeTruthy();
  });
});

describe("Ajout d'un même plat plusieurs fois", () => {
  it("incrémente la quantité au lieu de créer une nouvelle ligne", () => {
    render(<App />);
    addDish("Bruschetta");
    addDish("Bruschetta");

    const items = document.querySelectorAll(".cart .cart-item");
    expect(items).toHaveLength(1);
    expect(within(items[0]).getByText("x2")).toBeTruthy();
    expect(within(items[0]).getByText("€13.00")).toBeTruthy();
  });

  it("garde un sous-total correct avec des doublons", () => {
    render(<App />);
    addDish("Bruschetta");
    addDish("Bruschetta");
    const subtotal = screen.getByText("Subtotal").nextElementSibling.textContent;
    expect(subtotal).toBe("€13.00");
  });

  it("le badge du panier compte les unités", () => {
    render(<App />);
    addDish("Bruschetta");
    addDish("Bruschetta");
    addDish("Tiramisu");
    expect(document.querySelector(".cart-badge").textContent).toBe("3");
  });
});
