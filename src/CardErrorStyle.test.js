// @vitest-environment node
import { appCss, getDeclarations } from "./test-utils/css";

describe("Style des erreurs du formulaire de carte", () => {
  it("affiche le message d'erreur en rouge sans hériter des majuscules du label", () => {
    const rule = getDeclarations(appCss, ".card-error");
    expect(rule).toMatch(/color:\s*#d93a3a/);
    expect(rule).toMatch(/text-transform:\s*none/);
  });

  it("entoure le champ invalide en rouge", () => {
    expect(getDeclarations(appCss, ".card-input--invalid")).toMatch(/border-color:\s*#d93a3a/);
  });
});
