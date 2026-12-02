import { alertFor, evaluateBudget } from '../../domain/budget-status';
import { Expense } from '../../domain/expense';
import { roundMoney } from '../../domain/money';
import type { RegisterExpenseInput, RegisterExpenseOutput } from '../dto';
import type { BudgetRepository, Clock, ExpenseRepository, IdGenerator } from '../ports';

/** Use case 2: register an expense and tell whether it triggers a budget alert. */
export class RegisterExpense {
  constructor(
    private readonly expenses: ExpenseRepository,
    private readonly budgets: BudgetRepository,
    private readonly clock: Clock,
    private readonly ids: IdGenerator,
  ) {}

  async execute(input: RegisterExpenseInput): Promise<RegisterExpenseOutput> {
    // The entity checks amount, maximum, category and date. Nothing is stored if it fails.
    const expense = Expense.create({ id: this.ids.next(), ...input }, this.clock.today());

    // Accumulated total of the category in the month of the expense, including the new one.
    const sameMonth = await this.expenses.findByMonth(expense.month, expense.category);
    const monthTotal = roundMoney(sameMonth.reduce((sum, e) => sum + e.amount, 0) + expense.amount);

    const budget = await this.budgets.findByCategory(expense.category);
    const status = evaluateBudget(monthTotal, budget?.monthlyAmount);

    // In every case (also with an alert) the expense is registered.
    await this.expenses.add(expense);

    return {
      id: expense.id,
      amount: expense.amount,
      category: expense.category,
      date: expense.date,
      description: expense.description,
      monthTotal,
      budget: budget?.monthlyAmount ?? null,
      alert: alertFor(status) ?? null,
    };
  }
}
