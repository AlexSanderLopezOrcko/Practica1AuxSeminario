import { describe, expect, it } from 'vitest';
import { InvalidMonthError, UnknownCategoryError } from '../../src/domain/errors';
import { buildSystem } from '../support/fixtures';

const add = (
  system: ReturnType<typeof buildSystem>,
  amount: number,
  category: string,
  date: string,
) => system.registerExpense.execute({ amount, category, date, description: `${category} ${date}` });

describe('Use case: list expenses', () => {
  it('lists only the expenses of the requested month, ordered by date', async () => {
    const system = buildSystem();
    await add(system, 40, 'comida', '2026-12-02');
    await add(system, 30, 'transporte', '2026-12-01');
    await add(system, 99, 'comida', '2026-11-30');

    const output = await system.listExpenses.execute({ month: '2026-12' });
    expect(output.expenses.map((e) => e.date)).toEqual(['2026-12-01', '2026-12-02']);
    expect(output.total).toBe(70);
  });

  it('filters by category when one is given', async () => {
    const system = buildSystem();
    await add(system, 40, 'comida', '2026-12-02');
    await add(system, 30, 'transporte', '2026-12-01');

    const output = await system.listExpenses.execute({ month: '2026-12', category: 'comida' });
    expect(output.expenses).toHaveLength(1);
    expect(output.category).toBe('comida');
    expect(output.total).toBe(40);
  });

  it('rejects a month with a wrong format and a category that does not exist', async () => {
    const { listExpenses } = buildSystem();
    await expect(listExpenses.execute({ month: '12-2026' })).rejects.toThrow(InvalidMonthError);
    await expect(listExpenses.execute({ month: '2026-12', category: 'viajes' })).rejects.toThrow(
      UnknownCategoryError,
    );
  });
});

describe('Use case: monthly summary', () => {
  it('shows spent, budget, remaining and status for every category', async () => {
    const system = buildSystem();
    await system.defineBudget.execute({ category: 'comida', monthlyAmount: 500 });
    await system.defineBudget.execute({ category: 'transporte', monthlyAmount: 100 });
    await system.defineBudget.execute({ category: 'salud', monthlyAmount: 200 });
    await add(system, 100, 'comida', '2026-12-01');
    await add(system, 80, 'transporte', '2026-12-01');
    await add(system, 250, 'salud', '2026-12-01');
    await add(system, 50, 'educacion', '2026-12-01');

    const summary = await system.monthlySummary.execute({ month: '2026-12' });
    const row = (category: string) => summary.categories.find((c) => c.category === category);

    expect(summary.categories).toHaveLength(5);
    expect(row('comida')).toMatchObject({ spent: 100, remaining: 400, status: 'OK' });
    expect(row('transporte')).toMatchObject({
      spent: 80,
      remaining: 20,
      status: 'CERCA DEL LÍMITE',
    });
    expect(row('salud')).toMatchObject({ spent: 250, remaining: -50, status: 'EXCEDIDO' });
    expect(row('educacion')).toMatchObject({ spent: 50, budget: null, status: 'SIN PRESUPUESTO' });
    expect(row('ocio')).toMatchObject({ spent: 0, status: 'SIN PRESUPUESTO' });
  });

  it('rejects a month with a wrong format', async () => {
    const { monthlySummary } = buildSystem();
    await expect(monthlySummary.execute({ month: 'diciembre' })).rejects.toThrow(InvalidMonthError);
  });
});
