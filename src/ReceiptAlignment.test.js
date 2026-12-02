// @vitest-environment node
import { appCss, getDeclarations } from "./test-utils/css";

describe("Alignement du récapitulatif de succès", () => {
  it("aligne à gauche les lignes du reçu malgré le parent centré", () => {
    expect(getDeclarations(appCss, ".modal-item-list--receipt")).toMatch(/text-align:\s*left/);
  });
});
