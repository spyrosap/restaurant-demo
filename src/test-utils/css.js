import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

export const appCss = readFileSync(fileURLToPath(new URL("../App.css", import.meta.url)), "utf8");

function escapeRegExp(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// Returns the declarations of the first rule whose selector is exactly `selector`.
export function getDeclarations(css, selector) {
  const match = css.match(new RegExp(`(?:^|\\})\\s*${escapeRegExp(selector)}\\s*\\{([^}]*)\\}`, "m"));
  return match ? match[1] : "";
}

// Returns the body of the first @media block whose condition contains `condition`.
export function getMediaBlock(css, condition) {
  const start = css.search(new RegExp(`@media[^{]*${escapeRegExp(condition)}[^{]*\\{`));
  if (start === -1) return "";
  const open = css.indexOf("{", start);
  let depth = 0;
  for (let i = open; i < css.length; i++) {
    if (css[i] === "{") depth++;
    if (css[i] === "}" && --depth === 0) return css.slice(open + 1, i);
  }
  return "";
}
