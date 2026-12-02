// @vitest-environment node
import { appCss, getDeclarations } from "./test-utils/css";

describe("Débordement du champ CVV", () => {
  it("les champs de la ligne expiry/CVV peuvent rétrécir (min-width: 0)", () => {
    expect(getDeclarations(appCss, ".card-row .card-label")).toMatch(/min-width:\s*0/);
  });

  it("les inputs de carte ne dépassent pas leur conteneur (width: 100%)", () => {
    expect(getDeclarations(appCss, ".card-input")).toMatch(/width:\s*100%/);
  });
});
