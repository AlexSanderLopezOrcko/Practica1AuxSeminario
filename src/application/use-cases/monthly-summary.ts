import { evaluateBudget } from '../../domain/budget-status';
import { isValidMonth } from '../../domain/dates';
import { InvalidMonthError } from '../../domain/errors';
import { roundMoney } from '../../domain/money';
import { CATEGORIES } from '../../domain/rules';
import type { CategorySummaryDto, MonthlySummaryInput, MonthlySummaryOutput } from '../dto';
import type { BudgetRepository, ExpenseRepository } from '../ports';

/** Use case 4: per category and for a month, show spent, budget, remaining and status. */
export class MonthlySummary {
  constructor(
    private readonly expenses: ExpenseRepository,
    private readonly budgets: BudgetRepository,
  ) {}

  async execute(input: MonthlySummaryInput): Promise<MonthlySummaryOutput> {
    if (!isValidMonth(input.month)) throw new InvalidMonthError(input.month);

    const categories: CategorySummaryDto[] = [];
    for (const category of CATEGORIES) {
      const monthExpenses = await this.expenses.findByMonth(input.month, category);
      const spent = roundMoney(monthExpenses.reduce((sum, e) => sum + e.amount, 0));
      const budget = (await this.budgets.findByCategory(category))?.monthlyAmount;
      categories.push({
        category,
        spent,
        budget: budget ?? null,
        remaining: budget === undefined ? null : roundMoney(budget - spent),
        status: evaluateBudget(spent, budget),
      });
    }
    return { month: input.month, categories };
  }
}
