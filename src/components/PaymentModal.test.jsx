import { render, screen, fireEvent, act } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import PaymentModal from "./PaymentModal";

const cart = [
  { id: 1, name: "Bruschetta", price: 6.5, emoji: "🍞", quantity: 1 },
  { id: 5, name: "Classic Burger", price: 14, emoji: "🍔", quantity: 1 },
];

function setup() {
  const onClose = vi.fn();
  const onSuccess = vi.fn();
  const utils = render(<PaymentModal cart={cart} onClose={onClose} onSuccess={onSuccess} />);
  return { onClose, onSuccess, ...utils };
}

function goToCardStep() {
  fireEvent.click(screen.getByText("Proceed to Payment"));
}

function fillCard({ name = "Jane Smith", number = "4242424242424242", expiry = "1229", cvv = "123" } = {}) {
  fireEvent.change(screen.getByPlaceholderText("Jane Smith"), { target: { value: name } });
  fireEvent.change(screen.getByPlaceholderText("1234 5678 9012 3456"), { target: { value: number } });
  fireEvent.change(screen.getByPlaceholderText("MM/YY"), { target: { value: expiry } });
  fireEvent.change(screen.getByPlaceholderText("123"), { target: { value: cvv } });
}

const payButton = () => screen.getByRole("button", { name: /^Pay/ });

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date", "setTimeout", "clearTimeout"] });
  vi.setSystemTime(new Date("2026-06-15T12:00:00"));
});

afterEach(() => {
  vi.useRealTimers();
});

describe("PaymentModal – summary", () => {
  it("shows subtotal, 20% tax and total", () => {
    setup();
    expect(screen.getByText("Tax (20%)")).toBeInTheDocument();
    expect(screen.getByText("€20.50")).toBeInTheDocument(); // subtotal
    expect(screen.getByText("€4.10")).toBeInTheDocument(); // tax
    expect(screen.getByText("€24.60")).toBeInTheDocument(); // total
  });

  it("closes when clicking the overlay", () => {
    const { onClose, container } = setup();
    fireEvent.click(container.querySelector(".modal-overlay"));
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});

describe("PaymentModal – card step", () => {
  it("does not close or lose data when clicking the overlay", () => {
    const { onClose, container } = setup();
    goToCardStep();
    fillCard();
    fireEvent.click(container.querySelector(".modal-overlay"));
    expect(onClose).not.toHaveBeenCalled();
    expect(screen.getByPlaceholderText("Jane Smith")).toHaveValue("Jane Smith");
  });

  it("formats card number and expiry as the user types", () => {
    setup();
    goToCardStep();
    fillCard({ number: "4242424242424242", expiry: "1229" });
    expect(screen.getByPlaceholderText("1234 5678 9012 3456")).toHaveValue("4242 4242 4242 4242");
    expect(screen.getByPlaceholderText("MM/YY")).toHaveValue("12/29");
  });

  it("enables Pay with valid details", () => {
    setup();
    goToCardStep();
    fillCard();
    expect(payButton()).toBeEnabled();
  });

  it.each([
    ["missing name", { name: " " }],
    ["short card number", { number: "4242" }],
    ["short cvv", { cvv: "12" }],
  ])("keeps Pay disabled with %s", (_label, override) => {
    setup();
    goToCardStep();
    fillCard(override);
    expect(payButton()).toBeDisabled();
  });

  it.each([
    ["invalid month 13", "1327", false],
    ["invalid month 00", "0027", false],
    ["99/99", "9999", false],
    ["past year", "0120", false],
    ["past month this year", "0526", false],
    ["current month", "0626", true],
    ["later this year", "1226", true],
    ["future year", "0130", true],
  ])("expiry: %s (%s) -> payable=%s", (_label, expiry, payable) => {
    setup();
    goToCardStep();
    fillCard({ expiry });
    if (payable) expect(payButton()).toBeEnabled();
    else expect(payButton()).toBeDisabled();
  });
});

describe("PaymentModal – processing and success", () => {
  it("processes for 2s then shows success and clears cart on new order", () => {
    const { onSuccess } = setup();
    goToCardStep();
    fillCard();
    fireEvent.click(payButton());

    expect(screen.getByText("Processing your payment…")).toBeInTheDocument();
    act(() => vi.advanceTimersByTime(2000));

    expect(screen.getByText("Payment Successful!")).toBeInTheDocument();
    expect(screen.getByText(/Order DL-\d{5}/)).toBeInTheDocument();

    fireEvent.click(screen.getByText("Start New Order"));
    expect(onSuccess).toHaveBeenCalledTimes(1);
  });

  it("cannot be dismissed via the overlay while processing", () => {
    const { onClose, container } = setup();
    goToCardStep();
    fillCard();
    fireEvent.click(payButton());
    fireEvent.click(container.querySelector(".modal-overlay"));
    expect(onClose).not.toHaveBeenCalled();
  });
});
