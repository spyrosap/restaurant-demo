// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import App from "./App";
import { dishes } from "./data";

const namesIn = (category) =>
  dishes.filter((dish) => dish.category === category).map((dish) => dish.name);

const allNames = dishes.map((dish) => dish.name);

const shownDishes = () =>
  screen.getAllByRole("heading", { level: 3 }).map((heading) => heading.textContent);

const selectCategory = (name) => fireEvent.click(screen.getByRole("button", { name }));

describe("menu category filters", () => {
  beforeEach(() => {
    render(<App />);
  });

  afterEach(cleanup);

  it("shows every dish by default", () => {
    expect(shownDishes()).toEqual(allNames);
  });

  it.each(["Starters", "Mains", "Desserts"])("shows only %s when selected", (category) => {
    selectCategory(category);

    expect(shownDishes()).toEqual(namesIn(category));
  });

  it("replaces the previous filter when another category is selected", () => {
    selectCategory("Starters");
    selectCategory("Desserts");

    expect(shownDishes()).toEqual(namesIn("Desserts"));
  });

  it("shows every dish again when All is selected", () => {
    selectCategory("Mains");
    expect(shownDishes()).toEqual(namesIn("Mains"));

    selectCategory("All");
    expect(shownDishes()).toEqual(allNames);
  });
});
