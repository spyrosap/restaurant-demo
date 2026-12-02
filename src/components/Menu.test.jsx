import { useState } from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import Menu from "./Menu";
import { dishes } from "../data";

function Harness() {
  const [cat, setCat] = useState("All");
  return <Menu dishes={dishes} selectedCategory={cat} onCategoryChange={setCat} onAddToCart={() => {}} />;
}

describe("Filtres du menu", () => {
  it("affiche tous les plats avec la catégorie All", () => {
    render(<Harness />);
    expect(screen.getAllByRole("heading", { level: 3 })).toHaveLength(dishes.length);
  });

  it.each(["Starters", "Mains", "Desserts"])("n'affiche que les plats de la catégorie %s", (category) => {
    render(<Harness />);
    fireEvent.click(screen.getByRole("button", { name: category }));

    const expected = dishes.filter((d) => d.category === category).map((d) => d.name);
    const shown = screen.getAllByRole("heading", { level: 3 }).map((h) => h.textContent);
    expect(shown).toEqual(expected);
  });

  it("réaffiche tout après retour sur All", () => {
    render(<Harness />);
    fireEvent.click(screen.getByRole("button", { name: "Mains" }));
    fireEvent.click(screen.getByRole("button", { name: "All" }));
    expect(screen.getAllByRole("heading", { level: 3 })).toHaveLength(dishes.length);
  });
});
