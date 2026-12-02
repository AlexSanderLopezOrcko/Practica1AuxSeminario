import type { BudgetRepository, ExpenseRepository } from '../../application/ports';
import type { Budget } from '../../domain/budget';
import type { Expense } from '../../domain/expense';
import type { Category } from '../../domain/rules';

/** Expense repository that keeps everything in memory (used by the tests). */
export class InMemoryExpenseRepository implements ExpenseRepository {
  private readonly items: Expense[] = [];

  async add(expense: Expense): Promise<void> {
    this.items.push(expense);
  }

  async findByMonth(month: string, category?: Category): Promise<Expense[]> {
    return this.items.filter(
      (e) => e.month === month && (category === undefined || e.category === category),
    );
  }
}

/** Budget repository that keeps everything in memory (used by the tests). */
export class InMemoryBudgetRepository implements BudgetRepository {
  private readonly items = new Map<Category, Budget>();

  async save(budget: Budget): Promise<void> {
    this.items.set(budget.category, budget);
  }

  async findByCategory(category: Category): Promise<Budget | undefined> {
    return this.items.get(category);
  }
}
