import { isValidMonth } from '../../domain/dates';
import { InvalidMonthError, UnknownCategoryError } from '../../domain/errors';
import { roundMoney } from '../../domain/money';
import { isCategory } from '../../domain/rules';
import type { ListExpensesInput, ListExpensesOutput } from '../dto';
import type { ExpenseRepository } from '../ports';

/** Use case 3: list the expenses of a month, with an optional category filter. */
export class ListExpenses {
  constructor(private readonly expenses: ExpenseRepository) {}

  async execute(input: ListExpensesInput): Promise<ListExpensesOutput> {
    if (!isValidMonth(input.month)) throw new InvalidMonthError(input.month);
    if (input.category !== undefined && !isCategory(input.category)) {
      throw new UnknownCategoryError(input.category);
    }

    const found = await this.expenses.findByMonth(input.month, input.category);
    const sorted = [...found].sort((a, b) => a.date.localeCompare(b.date));

    return {
      month: input.month,
      category: input.category ?? null,
      expenses: sorted.map((e) => ({
        id: e.id,
        amount: e.amount,
        category: e.category,
        date: e.date,
        description: e.description,
      })),
      total: roundMoney(sorted.reduce((sum, e) => sum + e.amount, 0)),
    };
  }
}
