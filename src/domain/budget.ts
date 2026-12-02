import { InvalidBudgetError, UnknownCategoryError } from './errors';
import { roundMoney } from './money';
import { type Category, isCategory } from './rules';

/** Monthly budget (in Bs) of one category. It applies to every month until it is changed. */
export class Budget {
  private constructor(
    readonly category: Category,
    readonly monthlyAmount: number,
  ) {}

  static create(category: string, monthlyAmount: number): Budget {
    if (!isCategory(category)) throw new UnknownCategoryError(category);
    if (!Number.isFinite(monthlyAmount) || monthlyAmount <= 0) throw new InvalidBudgetError();
    return new Budget(category, roundMoney(monthlyAmount));
  }
}
