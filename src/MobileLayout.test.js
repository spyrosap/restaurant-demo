// @vitest-environment node
import { appCss, getDeclarations, getMediaBlock } from "./test-utils/css";

describe("Mise en page mobile", () => {
  const mobile = getMediaBlock(appCss, "max-width: 768px");

  it("définit une règle @media pour les petits écrans", () => {
    expect(mobile).not.toBe("");
  });

  it("empile le menu et le panier verticalement", () => {
    expect(getDeclarations(mobile, ".app-main")).toMatch(/flex-direction:\s*column/);
  });

  it("le panier prend toute la largeur au lieu de 360px fixes", () => {
    const cart = getDeclarations(mobile, ".cart");
    expect(cart).toMatch(/width:\s*100%/);
    expect(cart).toMatch(/position:\s*static/);
    expect(cart).toMatch(/height:\s*auto/);
  });
});

describe("En-tête mobile", () => {
  const mobile = getMediaBlock(appCss, "max-width: 768px");

  it("compacte la pastille de livraison pour tenir dans la largeur", () => {
    expect(getDeclarations(mobile, ".delivery-eta")).toMatch(/font-size/);
    expect(getDeclarations(mobile, ".delivery-eta .eta-icon")).toMatch(/display:\s*none/);
  });
});
