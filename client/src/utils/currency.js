const nepaliNumberFormatter = new Intl.NumberFormat("en-NP", {
  maximumFractionDigits: 2,
});

export function formatNPR(amount) {
  return `NPR ${nepaliNumberFormatter.format(amount)}`;
}
