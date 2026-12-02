import { Budget } from '../../domain/budget';
import type { DefineBudgetInput, DefineBudgetOutput } from '../dto';
import type { BudgetRepository } from '../ports';

/** Use case 1: define (or change) the monthly budget of a category. */
export class DefineBudget {
  constructor(private readonly budgets: BudgetRepository) {}

  async execute(input: DefineBudgetInput): Promise<DefineBudgetOutput> {
    const budget = Budget.create(input.category, input.monthlyAmount);
    await this.budgets.save(budget);
    return { category: budget.category, monthlyAmount: budget.monthlyAmount };
  }
}
