// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import App from "../App";

const STARTERS = ["Bruschetta", "Soup of the Day", "Garlic Prawns", "Caesar Salad"];
const MAINS = ["Classic Burger", "Grilled Salmon", "Margherita Pizza", "Mushroom Risotto", "Chicken Tikka Masala"];
const DESSERTS = ["Chocolate Lava Cake", "Crème Brûlée", "Tiramisu"];
const ALL = [...STARTERS, ...MAINS, ...DESSERTS];

function setup() {
  const user = userEvent.setup();
  const view = render(<App />);
  const texts = (selector) =>
    [...view.container.querySelectorAll(selector)].map((el) => el.textContent);

  return {
    user,
    shownDishes: () => texts(".dish-card h3"),
    cartItems: () => texts(".cart-item-name"),
    activeFilters: () => texts(".filter-btn.active"),
    selectFilter: (name) => user.click(screen.getByRole("button", { name })),
  };
}

afterEach(cleanup);

describe("Filtre par catégorie du menu", () => {
  it("affiche les 12 plats avec le filtre « All » actif par défaut", () => {
    const { shownDishes, activeFilters } = setup();

    expect(shownDishes()).toEqual(ALL);
    expect(activeFilters()).toEqual(["All"]);
  });

  it.each([
    ["Starters", STARTERS],
    ["Mains", MAINS],
    ["Desserts", DESSERTS],
  ])("n'affiche que les plats de la catégorie « %s »", async (category, expected) => {
    const { selectFilter, shownDishes } = setup();

    await selectFilter(category);

    expect(shownDishes()).toEqual(expected);
  });

  it.each(["Starters", "Mains", "Desserts"])("active uniquement le bouton « %s » après un clic", async (category) => {
    const { selectFilter, activeFilters } = setup();

    await selectFilter(category);

    expect(activeFilters()).toEqual([category]);
  });

  it("réaffiche les 12 plats au retour sur « All »", async () => {
    const { selectFilter, shownDishes } = setup();

    await selectFilter("Desserts");
    expect(shownDishes()).toEqual(DESSERTS);

    await selectFilter("All");
    expect(shownDishes()).toEqual(ALL);
  });

  it("conserve le panier lors d'un changement de catégorie", async () => {
    const { user, selectFilter, cartItems } = setup();

    await user.click(screen.getAllByRole("button", { name: "Add to cart" })[0]);
    await selectFilter("Desserts");

    expect(cartItems()).toEqual(["Bruschetta"]);
  });
});
