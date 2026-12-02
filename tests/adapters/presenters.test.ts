import { describe, expect, it } from 'vitest';
import { JsonPresenter } from '../../src/adapters/presenters/json-presenter';
import { TextPresenter } from '../../src/adapters/presenters/text-presenter';
import type { MonthlySummaryOutput, RegisterExpenseOutput } from '../../src/application/dto';

const OWNER = 'Alex Sander Lopez Orcko';

const nearLimit: RegisterExpenseOutput = {
  id: 'id-1',
  amount: 380,
  category: 'comida',
  date: '2026-12-02',
  description: 'Mercado',
  monthTotal: 380,
  budget: 500,
  alert: 'CERCA DEL LÍMITE',
};

const summary: MonthlySummaryOutput = {
  month: '2026-12',
  categories: [
    { category: 'comida', spent: 380, budget: 500, remaining: 120, status: 'CERCA DEL LÍMITE' },
    { category: 'ocio', spent: 0, budget: null, remaining: null, status: 'SIN PRESUPUESTO' },
  ],
};

describe('Text presenter', () => {
  const presenter = new TextPresenter(OWNER);

  it('shows the full name of the owner in the header of every report', () => {
    expect(presenter.expenseRegistered(nearLimit)).toContain(OWNER);
    expect(presenter.monthlySummary(summary)).toContain(OWNER);
  });

  it('shows the alert and the alert threshold of the system (76 %)', () => {
    const text = presenter.expenseRegistered(nearLimit);
    expect(text).toContain('ALERTA: CERCA DEL LÍMITE');
    expect(text).toContain('umbral de alerta: 76 %');
    expect(text).toContain('76.0 %');
  });

  it('does not show an alert when there is none', () => {
    const text = presenter.expenseRegistered({ ...nearLimit, alert: null, budget: null });
    expect(text).not.toContain('ALERTA');
    expect(text).toContain('sin presupuesto');
  });

  it('shows one row per category with its status in the monthly summary', () => {
    const text = presenter.monthlySummary(summary);
    expect(text).toContain('CERCA DEL LÍMITE');
    expect(text).toContain('SIN PRESUPUESTO');
  });

  it('says clearly when there are no expenses and prefixes errors', () => {
    const empty = { month: '2026-12', category: null, expenses: [], total: 0 };
    expect(presenter.expenseList(empty)).toContain('No hay gastos registrados.');
    expect(presenter.error('monto inválido')).toBe('ERROR: monto inválido');
  });
});

describe('JSON presenter', () => {
  const presenter = new JsonPresenter(OWNER);

  it('produces valid JSON that includes the owner and the result', () => {
    const parsed = JSON.parse(presenter.expenseRegistered(nearLimit));
    expect(parsed.owner).toBe(OWNER);
    expect(parsed.type).toBe('expense_registered');
    expect(parsed.result.alert).toBe('CERCA DEL LÍMITE');
  });

  it('produces valid JSON for the monthly summary and for errors', () => {
    expect(JSON.parse(presenter.monthlySummary(summary)).result.categories).toHaveLength(2);
    expect(JSON.parse(presenter.error('fecha futura'))).toMatchObject({
      type: 'error',
      error: 'fecha futura',
    });
  });
});
