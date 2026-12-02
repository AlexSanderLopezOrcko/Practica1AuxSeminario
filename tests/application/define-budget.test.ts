import { describe, expect, it } from 'vitest';
import { InvalidBudgetError, UnknownCategoryError } from '../../src/domain/errors';
import { buildSystem } from '../support/fixtures';

describe('Use case: define budget', () => {
  it('defines the monthly budget of a category', async () => {
    const { defineBudget } = buildSystem();
    const output = await defineBudget.execute({ category: 'comida', monthlyAmount: 600 });
    expect(output).toEqual({ category: 'comida', monthlyAmount: 600 });
  });

  it('replaces the previous budget when it is defined again', async () => {
    const { defineBudget, monthlySummary } = buildSystem();
    await defineBudget.execute({ category: 'comida', monthlyAmount: 600 });
    await defineBudget.execute({ category: 'comida', monthlyAmount: 900 });

    const summary = await monthlySummary.execute({ month: '2026-12' });
    expect(summary.categories.find((c) => c.category === 'comida')?.budget).toBe(900);
  });

  it('rejects a budget that is not greater than zero', async () => {
    const { defineBudget } = buildSystem();
    await expect(defineBudget.execute({ category: 'comida', monthlyAmount: 0 })).rejects.toThrow(
      InvalidBudgetError,
    );
  });

  it('rejects a category that does not exist', async () => {
    const { defineBudget } = buildSystem();
    await expect(defineBudget.execute({ category: 'viajes', monthlyAmount: 100 })).rejects.toThrow(
      UnknownCategoryError,
    );
  });
});
