import { isValidDate, monthOf } from './dates';
import {
  AmountExceedsMaximumError,
  FutureDateError,
  InvalidAmountError,
  InvalidDateError,
  UnknownCategoryError,
} from './errors';
import { roundMoney } from './money';
import { type Category, MAX_EXPENSE_AMOUNT, isCategory } from './rules';

export interface ExpenseProps {
  id: string;
  amount: number;
  category: string;
  date: string;
  description: string;
}

/**
 * A personal expense. It can only be created if it respects the business rules:
 * amount > 0 and <= maximum, existing category, valid date that is not in the future.
 */
export class Expense {
  private constructor(
    readonly id: string,
    readonly amount: number,
    readonly category: Category,
    readonly date: string,
    readonly description: string,
  ) {}

  /** Creates a new expense. `today` (YYYY-MM-DD) is the latest date allowed. */
  static create(props: ExpenseProps, today: string): Expense {
    const expense = Expense.restore(props);
    if (expense.date > today) throw new FutureDateError(expense.date);
    return expense;
  }

  /** Rebuilds an expense from stored data: same checks, except the "not in the future" rule. */
  static restore(props: ExpenseProps): Expense {
    if (!Number.isFinite(props.amount) || props.amount <= 0) throw new InvalidAmountError();
    if (props.amount > MAX_EXPENSE_AMOUNT) throw new AmountExceedsMaximumError(MAX_EXPENSE_AMOUNT);
    if (!isCategory(props.category)) throw new UnknownCategoryError(props.category);
    if (!isValidDate(props.date)) throw new InvalidDateError(props.date);
    return new Expense(
      props.id,
      roundMoney(props.amount),
      props.category,
      props.date,
      props.description.trim(),
    );
  }

  /** Month (YYYY-MM) of the expense. */
  get month(): string {
    return monthOf(this.date);
  }
}
