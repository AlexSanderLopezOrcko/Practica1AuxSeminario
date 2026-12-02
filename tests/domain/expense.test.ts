import { describe, expect, it } from 'vitest';
import {
  AmountExceedsMaximumError,
  FutureDateError,
  InvalidAmountError,
  InvalidDateError,
  UnknownCategoryError,
} from '../../src/domain/errors';
import { Expense } from '../../src/domain/expense';
import { MAX_EXPENSE_AMOUNT } from '../../src/domain/rules';

const TODAY = '2026-12-02';

const valid = {
  id: 'e1',
  amount: 50,
  category: 'comida',
  date: '2026-12-01',
  description: 'Almuerzo',
};

describe('Expense entity', () => {
  it('creates an expense when every rule is respected', () => {
    const expense = Expense.create(valid, TODAY);
    expect(expense.amount).toBe(50);
    expect(expense.category).toBe('comida');
    expect(expense.month).toBe('2026-12');
  });

  it('accepts an expense dated today', () => {
    expect(() => Expense.create({ ...valid, date: TODAY }, TODAY)).not.toThrow();
  });

  it('rejects an amount of zero or less', () => {
    expect(() => Expense.create({ ...valid, amount: 0 }, TODAY)).toThrow(InvalidAmountError);
    expect(() => Expense.create({ ...valid, amount: -5 }, TODAY)).toThrow(InvalidAmountError);
  });

  it('rejects an amount that is not a number', () => {
    expect(() => Expense.create({ ...valid, amount: Number.NaN }, TODAY)).toThrow(
      InvalidAmountError,
    );
  });

  it('accepts exactly the maximum amount and rejects anything above it', () => {
    expect(() => Expense.create({ ...valid, amount: MAX_EXPENSE_AMOUNT }, TODAY)).not.toThrow();
    expect(() => Expense.create({ ...valid, amount: MAX_EXPENSE_AMOUNT + 0.01 }, TODAY)).toThrow(
      AmountExceedsMaximumError,
    );
  });

  it('rejects a category that does not exist', () => {
    expect(() => Expense.create({ ...valid, category: 'viajes' }, TODAY)).toThrow(
      UnknownCategoryError,
    );
  });

  it('rejects a date in the future', () => {
    expect(() => Expense.create({ ...valid, date: '2026-12-03' }, TODAY)).toThrow(FutureDateError);
  });

  it('rejects a date that is not a real calendar date', () => {
    expect(() => Expense.create({ ...valid, date: '2026-02-31' }, TODAY)).toThrow(InvalidDateError);
    expect(() => Expense.create({ ...valid, date: 'ayer' }, TODAY)).toThrow(InvalidDateError);
  });
});
