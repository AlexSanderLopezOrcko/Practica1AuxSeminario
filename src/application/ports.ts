import type { Budget } from '../domain/budget';
import type { Expense } from '../domain/expense';
import type { Category } from '../domain/rules';

/**
 * Interfaces that the use cases need from the outside world.
 * They are defined in the core; adapters and infrastructure implement them.
 */

export interface ExpenseRepository {
  add(expense: Expense): Promise<void>;
  /** Expenses of a month (YYYY-MM), optionally filtered by category. */
  findByMonth(month: string, category?: Category): Promise<Expense[]>;
}

export interface BudgetRepository {
  /** Saves the budget of a category, replacing the previous one if it exists. */
  save(budget: Budget): Promise<void>;
  findByCategory(category: Category): Promise<Budget | undefined>;
}

export interface Clock {
  /** Today's date as YYYY-MM-DD. */
  today(): string;
}

export interface IdGenerator {
  next(): string;
}
