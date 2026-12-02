import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { DefineBudget } from '../../src/application/use-cases/define-budget';
import { MonthlySummary } from '../../src/application/use-cases/monthly-summary';
import { RegisterExpense } from '../../src/application/use-cases/register-expense';
import { Budget } from '../../src/domain/budget';
import { Expense } from '../../src/domain/expense';
import {
  JsonFileBudgetRepository,
  JsonFileExpenseRepository,
} from '../../src/infrastructure/persistence/json-file-repositories';
import { JsonFileStore } from '../../src/infrastructure/persistence/json-file-store';
import { FixedClock, SequentialIds } from '../support/fixtures';

let directory: string;
let file: string;

/** Builds new repository objects on the same file, like starting the system again. */
function openSystem() {
  const store = new JsonFileStore(file);
  return {
    expenses: new JsonFileExpenseRepository(store),
    budgets: new JsonFileBudgetRepository(store),
  };
}

const sample = (id: string, amount: number, category: string, date: string) =>
  Expense.create({ id, amount, category, date, description: 'Prueba' }, '2026-12-02');

beforeEach(async () => {
  directory = await mkdtemp(join(tmpdir(), 'expense-tracker-'));
  file = join(directory, 'data', 'expenses.json');
});

afterEach(async () => {
  await rm(directory, { recursive: true, force: true });
});

describe('JSON file repositories (integration)', () => {
  it('starts empty when the data file does not exist yet', async () => {
    const { expenses, budgets } = openSystem();
    expect(await expenses.findByMonth('2026-12')).toEqual([]);
    expect(await budgets.findByCategory('comida')).toBeUndefined();
  });

  it('keeps the expenses after the system is closed and opened again', async () => {
    const first = openSystem();
    await first.expenses.add(sample('a', 120.5, 'comida', '2026-12-01'));

    const second = openSystem();
    const found = await second.expenses.findByMonth('2026-12');
    expect(found).toHaveLength(1);
    expect(found[0]).toMatchObject({ id: 'a', amount: 120.5, category: 'comida' });
  });

  it('keeps the budgets after restart and replaces the budget of the same category', async () => {
    const first = openSystem();
    await first.budgets.save(Budget.create('comida', 500));
    await first.budgets.save(Budget.create('comida', 800));
    await first.budgets.save(Budget.create('salud', 200));

    const second = openSystem();
    expect((await second.budgets.findByCategory('comida'))?.monthlyAmount).toBe(800);
    expect((await second.budgets.findByCategory('salud'))?.monthlyAmount).toBe(200);
  });

  it('filters by month and by category when reading from the file', async () => {
    const { expenses } = openSystem();
    await expenses.add(sample('a', 10, 'comida', '2026-12-01'));
    await expenses.add(sample('b', 20, 'transporte', '2026-12-02'));
    await expenses.add(sample('c', 30, 'comida', '2026-11-30'));

    expect(await expenses.findByMonth('2026-12')).toHaveLength(2);
    expect(await expenses.findByMonth('2026-12', 'comida')).toHaveLength(1);
    expect(await expenses.findByMonth('2026-11')).toHaveLength(1);
  });

  it('writes a readable JSON data file', async () => {
    const { expenses } = openSystem();
    await expenses.add(sample('a', 10, 'comida', '2026-12-01'));
    const content = JSON.parse(await readFile(file, 'utf8'));
    expect(content.expenses[0].id).toBe('a');
  });

  it('works end to end with the use cases and survives a restart', async () => {
    const first = openSystem();
    await new DefineBudget(first.budgets).execute({ category: 'comida', monthlyAmount: 500 });
    const registered = await new RegisterExpense(
      first.expenses,
      first.budgets,
      new FixedClock(),
      new SequentialIds(),
    ).execute({ amount: 400, category: 'comida', date: '2026-12-01', description: 'Mercado' });
    expect(registered.alert).toBe('CERCA DEL LÍMITE');

    const second = openSystem();
    const summary = await new MonthlySummary(second.expenses, second.budgets).execute({
      month: '2026-12',
    });
    expect(summary.categories.find((c) => c.category === 'comida')).toMatchObject({
      spent: 400,
      budget: 500,
      remaining: 100,
      status: 'CERCA DEL LÍMITE',
    });
  });
});
