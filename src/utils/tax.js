export const TAX_RATE = 0.2;

export function taxLabel(rate = TAX_RATE) {
  return `Tax (${Math.round(rate * 100)}%)`;
}
