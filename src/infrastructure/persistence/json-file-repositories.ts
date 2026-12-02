import type { BudgetRepository, ExpenseRepository } from '../../application/ports';
import { Budget } from '../../domain/budget';
import { Expense } from '../../domain/expense';
import type { Category } from '../../domain/rules';
import type { JsonFileStore } from './json-file-store';

/** Persistent expense repository: the data survives a restart of the system. */
export class JsonFileExpenseRepository implements ExpenseRepository {
  constructor(private readonly store: JsonFileStore) {}

  async add(expense: Expense): Promise<void> {
    const data = await this.store.read();
    data.expenses.push({
      id: expense.id,
      amount: expense.amount,
      category: expense.category,
      date: expense.date,
      description: expense.description,
    });
    await this.store.write(data);
  }

  async findByMonth(month: string, category?: Category): Promise<Expense[]> {
    const data = await this.store.read();
    return data.expenses
      .map((stored) => Expense.restore(stored))
      .filter((e) => e.month === month && (category === undefined || e.category === category));
  }
}

/** Persistent budget repository: one budget per category, kept in the same data file. */
export class JsonFileBudgetRepository implements BudgetRepository {
  constructor(private readonly store: JsonFileStore) {}

  async save(budget: Budget): Promise<void> {
    const data = await this.store.read();
    const others = data.budgets.filter((b) => b.category !== budget.category);
    others.push({ category: budget.category, monthlyAmount: budget.monthlyAmount });
    await this.store.write({ ...data, budgets: others });
  }

  async findByCategory(category: Category): Promise<Budget | undefined> {
    const data = await this.store.read();
    const stored = data.budgets.find((b) => b.category === category);
    return stored ? Budget.create(stored.category, stored.monthlyAmount) : undefined;
  }
}
