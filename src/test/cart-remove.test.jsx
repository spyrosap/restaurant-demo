import { describe, it, expect } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import App from "../App";

// --- Helpers ---------------------------------------------------------------

function setup() {
  const user = userEvent.setup();
  const { container } = render(<App />);
  return { user, container };
}

async function addDish(user, name) {
  const card = screen.getByRole("heading", { name }).closest(".dish-card");
  await user.click(within(card).getByRole("button", { name: "Add to cart" }));
}

function cart(container) {
  return container.querySelector("aside.cart");
}

function cartLines(container) {
  return [...cart(container).querySelectorAll(".cart-item-name")].map((el) => el.textContent);
}

async function removeLine(user, container, index) {
  const buttons = cart(container).querySelectorAll(".remove-btn");
  await user.click(buttons[index]);
}

function badge(container) {
  return container.querySelector(".cart-badge")?.textContent ?? null;
}

function totalsRow(container, label) {
  const row = [...cart(container).querySelectorAll(".cart-totals-row")].find((r) =>
    r.textContent.startsWith(label)
  );
  return row.lastElementChild.textContent;
}

async function fillThreeDishes(user) {
  await addDish(user, "Bruschetta");
  await addDish(user, "Soup of the Day");
  await addDish(user, "Garlic Prawns");
}

// --- Nominal cases ---------------------------------------------------------

describe("Removing an item from the cart", () => {
  it("T1 - removes only the middle line", async () => {
    const { user, container } = setup();
    await fillThreeDishes(user);

    await removeLine(user, container, 1);

    expect(cartLines(container)).toEqual(["Bruschetta", "Garlic Prawns"]);
  });

  it("T2 - removes only the first line", async () => {
    const { user, container } = setup();
    await fillThreeDishes(user);

    await removeLine(user, container, 0);

    expect(cartLines(container)).toEqual(["Soup of the Day", "Garlic Prawns"]);
  });

  it("T3 - removes only the last line", async () => {
    const { user, container } = setup();
    await fillThreeDishes(user);

    await removeLine(user, container, 2);

    expect(cartLines(container)).toEqual(["Bruschetta", "Soup of the Day"]);
  });

  it("T4 - removing the only item empties the cart", async () => {
    const { user, container } = setup();
    await addDish(user, "Bruschetta");

    await removeLine(user, container, 0);

    expect(cartLines(container)).toEqual([]);
    expect(within(cart(container)).getByText("No items yet.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Place Order" })).toBeDisabled();
  });

  // --- Edge case: same dish added twice ------------------------------------

  it("T5 - with the same dish twice, removes only the clicked line", async () => {
    const { user, container } = setup();
    await addDish(user, "Bruschetta");
    await addDish(user, "Bruschetta");
    await addDish(user, "Soup of the Day");

    await removeLine(user, container, 0);

    expect(cartLines(container)).toEqual(["Bruschetta", "Soup of the Day"]);
  });

  // --- Side effects ----------------------------------------------------------

  it("T6 - the cart badge shows the remaining number of items", async () => {
    const { user, container } = setup();
    await fillThreeDishes(user);
    expect(badge(container)).toBe("3");

    await removeLine(user, container, 1);

    expect(badge(container)).toBe("2");
  });

  it("T7 - subtotal, tax and total are recalculated without the removed item", async () => {
    const { user, container } = setup();
    await fillThreeDishes(user); // 6.50 + 5.00 + 9.50 = 21.00

    await removeLine(user, container, 1); // remove Soup (5.00)

    // Subtotal 16.00. Tax uses the rate currently in the code (20%).
    expect(totalsRow(container, "Subtotal")).toBe("€16.00");
    expect(totalsRow(container, "Tax")).toBe("€3.20");
    expect(totalsRow(container, "Total")).toBe("€19.20");
  });

  it("T8 - successive removals keep the cart correct at each step", async () => {
    const { user, container } = setup();
    await fillThreeDishes(user);

    await removeLine(user, container, 0);
    expect(cartLines(container)).toEqual(["Soup of the Day", "Garlic Prawns"]);
    expect(badge(container)).toBe("2");

    await removeLine(user, container, 0);
    expect(cartLines(container)).toEqual(["Garlic Prawns"]);
    expect(badge(container)).toBe("1");

    await removeLine(user, container, 0);
    expect(cartLines(container)).toEqual([]);
    expect(badge(container)).toBeNull();
  });
});
