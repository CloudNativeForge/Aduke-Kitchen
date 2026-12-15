/** Formats an amount in Canadian dollars, e.g. 165 -> "$165.00 CAD". */
export function formatCad(amount) {
  return `$${amount.toFixed(2)} CAD`;
}
