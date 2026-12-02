/**
 * Business constants of the system. They are defined only here, in the core.
 *
 * The two personalized values come from the last two digits of the author's ID:
 *   D1 = last digit        = 6
 *   D2 = second to last    = 6
 */
const D1 = 6;
const D2 = 6;

/** Percentage of the budget at which the "CERCA DEL LÍMITE" alert starts (70 + D1 = 76 %). */
export const ALERT_THRESHOLD_PERCENT = 70 + D1;

/** Maximum amount (in Bs) accepted for a single expense ((D2 + 1) * 100 = 700 Bs). */
export const MAX_EXPENSE_AMOUNT = (D2 + 1) * 100;

/** The five expense categories of this system. */
export const CATEGORIES = ['comida', 'transporte', 'educacion', 'salud', 'ocio'] as const;

export type Category = (typeof CATEGORIES)[number];

export function isCategory(value: string): value is Category {
  return (CATEGORIES as readonly string[]).includes(value);
}
