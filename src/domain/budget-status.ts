import { toCents } from './money';
import { ALERT_THRESHOLD_PERCENT } from './rules';

export type BudgetStatus = 'OK' | 'CERCA DEL LÍMITE' | 'EXCEDIDO' | 'SIN PRESUPUESTO';

/** Alert returned when an expense is registered (only the two warning states). */
export type BudgetAlert = 'CERCA DEL LÍMITE' | 'EXCEDIDO';

/**
 * Compares what was spent with the budget of the category:
 * - no budget                      -> SIN PRESUPUESTO
 * - spent above 100 % of budget    -> EXCEDIDO
 * - spent at or above the threshold -> CERCA DEL LÍMITE
 * - otherwise                       -> OK
 */
export function evaluateBudget(spent: number, budget: number | undefined): BudgetStatus {
  if (budget === undefined) return 'SIN PRESUPUESTO';
  const spentCents = toCents(spent);
  const budgetCents = toCents(budget);
  if (spentCents > budgetCents) return 'EXCEDIDO';
  if (spentCents * 100 >= budgetCents * ALERT_THRESHOLD_PERCENT) return 'CERCA DEL LÍMITE';
  return 'OK';
}

/** Only EXCEDIDO and CERCA DEL LÍMITE are alerts; any other state has no alert. */
export function alertFor(status: BudgetStatus): BudgetAlert | undefined {
  return status === 'EXCEDIDO' || status === 'CERCA DEL LÍMITE' ? status : undefined;
}
