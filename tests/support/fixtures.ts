import {
  InMemoryBudgetRepository,
  InMemoryExpenseRepository,
} from '../../src/adapters/repositories/in-memory-repositories';
import type { Clock, IdGenerator } from '../../src/application/ports';
import { DefineBudget } from '../../src/application/use-cases/define-budget';
import { ListExpenses } from '../../src/application/use-cases/list-expenses';
import { MonthlySummary } from '../../src/application/use-cases/monthly-summary';
import { RegisterExpense } from '../../src/application/use-cases/register-expense';

export const TODAY = '2026-12-02';

export class FixedClock implements Clock {
  constructor(private readonly date: string = TODAY) {}

  today(): string {
    return this.date;
  }
}

export class SequentialIds implements IdGenerator {
  private counter = 0;

  next(): string {
    this.counter += 1;
    return `id-${this.counter}`;
  }
}

/** Wires the use cases with in-memory repositories, a fixed clock and sequential ids. */
export function buildSystem() {
  const expenses = new InMemoryExpenseRepository();
  const budgets = new InMemoryBudgetRepository();
  const clock = new FixedClock();
  const ids = new SequentialIds();
  return {
    defineBudget: new DefineBudget(budgets),
    registerExpense: new RegisterExpense(expenses, budgets, clock, ids),
    listExpenses: new ListExpenses(expenses),
    monthlySummary: new MonthlySummary(expenses, budgets),
  };
}
