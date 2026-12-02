import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import Cart from "./Cart";

const items = [
  { id: 1, name: "Bruschetta", price: 6.5, emoji: "🍞", quantity: 1 },
  { id: 5, name: "Classic Burger", price: 14, emoji: "🍔", quantity: 1 },
];

describe("Cart", () => {
  it("is empty with checkout disabled", () => {
    render(<Cart cart={[]} onRemove={() => {}} onCheckout={() => {}} />);
    expect(screen.getByText("No items yet.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Place Order" })).toBeDisabled();
  });

  it("shows totals with a 20% tax that matches its label", () => {
    render(<Cart cart={items} onRemove={() => {}} onCheckout={() => {}} />);
    expect(screen.getByText("Tax (20%)")).toBeInTheDocument();
    expect(screen.getByText("€20.50")).toBeInTheDocument();
    expect(screen.getByText("€4.10")).toBeInTheDocument();
    expect(screen.getByText("€24.60")).toBeInTheDocument();
  });

  it("calls onCheckout", () => {
    const onCheckout = vi.fn();
    render(<Cart cart={items} onRemove={() => {}} onCheckout={onCheckout} />);
    fireEvent.click(screen.getByRole("button", { name: "Place Order" }));
    expect(onCheckout).toHaveBeenCalledTimes(1);
  });
});
