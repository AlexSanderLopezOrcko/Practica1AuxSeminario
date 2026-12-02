import { describe, expect, it } from 'vitest';
import {
  AmountExceedsMaximumError,
  FutureDateError,
  InvalidAmountError,
  UnknownCategoryError,
} from '../../src/domain/errors';
import { buildSystem } from '../support/fixtures';

const expense = (amount: number, date = '2026-12-01', category = 'comida') => ({
  amount,
  category,
  date,
  description: 'Gasto de prueba',
});

describe('Use case: register expense', () => {
  it('registers an expense without alert when the category has no budget', async () => {
    const { registerExpense } = buildSystem();
    const output = await registerExpense.execute(expense(100));
    expect(output.alert).toBeNull();
    expect(output.budget).toBeNull();
    expect(output.monthTotal).toBe(100);
  });

  it('gives no alert below the alert threshold (76 %)', async () => {
    const { defineBudget, registerExpense } = buildSystem();
    await defineBudget.execute({ category: 'comida', monthlyAmount: 500 });
    const output = await registerExpense.execute(expense(375));
    expect(output.alert).toBeNull();
  });

  it('gives CERCA DEL LÍMITE when the total reaches the threshold', async () => {
    const { defineBudget, registerExpense } = buildSystem();
    await defineBudget.execute({ category: 'comida', monthlyAmount: 500 });
    const output = await registerExpense.execute(expense(380));
    expect(output.monthTotal).toBe(380);
    expect(output.alert).toBe('CERCA DEL LÍMITE');
  });

  it('gives EXCEDIDO when the accumulated total passes the budget, and still registers it', async () => {
    const { defineBudget, registerExpense, listExpenses } = buildSystem();
    await defineBudget.execute({ category: 'comida', monthlyAmount: 500 });
    await registerExpense.execute(expense(400));
    const output = await registerExpense.execute(expense(150));

    expect(output.monthTotal).toBe(550);
    expect(output.alert).toBe('EXCEDIDO');
    const list = await listExpenses.execute({ month: '2026-12' });
    expect(list.expenses).toHaveLength(2);
  });

  it('accumulates only the same category and the same month', async () => {
    const { defineBudget, registerExpense } = buildSystem();
    await defineBudget.execute({ category: 'comida', monthlyAmount: 500 });
    await registerExpense.execute(expense(300, '2026-11-20'));
    await registerExpense.execute(expense(300, '2026-12-01', 'transporte'));
    const output = await registerExpense.execute(expense(100));
    expect(output.monthTotal).toBe(100);
    expect(output.alert).toBeNull();
  });

  it('rejects an invalid amount and stores nothing', async () => {
    const { registerExpense, listExpenses } = buildSystem();
    await expect(registerExpense.execute(expense(0))).rejects.toThrow(InvalidAmountError);
    const list = await listExpenses.execute({ month: '2026-12' });
    expect(list.expenses).toHaveLength(0);
  });

  it('rejects an amount above the maximum per expense (700 Bs)', async () => {
    const { registerExpense } = buildSystem();
    await expect(registerExpense.execute(expense(700.01))).rejects.toThrow(
      AmountExceedsMaximumError,
    );
  });

  it('rejects a category that does not exist', async () => {
    const { registerExpense } = buildSystem();
    await expect(registerExpense.execute(expense(50, '2026-12-01', 'viajes'))).rejects.toThrow(
      UnknownCategoryError,
    );
  });

  it('rejects a date in the future', async () => {
    const { registerExpense } = buildSystem();
    await expect(registerExpense.execute(expense(50, '2026-12-03'))).rejects.toThrow(
      FutureDateError,
    );
  });
});
