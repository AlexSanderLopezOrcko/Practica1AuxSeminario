import type { BudgetAlert, BudgetStatus } from '../domain/budget-status';

/**
 * Plain input and output objects (DTO) of the use cases.
 * Use cases never receive or return domain entities or database objects.
 */

export interface DefineBudgetInput {
  category: string;
  monthlyAmount: number;
}

export interface DefineBudgetOutput {
  category: string;
  monthlyAmount: number;
}

export interface RegisterExpenseInput {
  amount: number;
  category: string;
  date: string;
  description: string;
}

export interface RegisterExpenseOutput {
  id: string;
  amount: number;
  category: string;
  date: string;
  description: string;
  /** Accumulated spending of the category in the month of the expense, including this one. */
  monthTotal: number;
  /** Monthly budget of the category (null when it has none). */
  budget: number | null;
  /** Alert caused by this expense (null when there is none). */
  alert: BudgetAlert | null;
}

export interface ListExpensesInput {
  month: string;
  category?: string;
}

export interface ExpenseDto {
  id: string;
  amount: number;
  category: string;
  date: string;
  description: string;
}

export interface ListExpensesOutput {
  month: string;
  category: string | null;
  expenses: ExpenseDto[];
  total: number;
}

export interface MonthlySummaryInput {
  month: string;
}

export interface CategorySummaryDto {
  category: string;
  spent: number;
  budget: number | null;
  remaining: number | null;
  status: BudgetStatus;
}

export interface MonthlySummaryOutput {
  month: string;
  categories: CategorySummaryDto[];
}
