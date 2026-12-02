/** Rounds an amount of money to two decimals (centavos). */
export function roundMoney(amount: number): number {
  return Math.round(amount * 100) / 100;
}

/** Converts an amount to integer centavos so comparisons do not suffer from float errors. */
export function toCents(amount: number): number {
  return Math.round(amount * 100);
}
