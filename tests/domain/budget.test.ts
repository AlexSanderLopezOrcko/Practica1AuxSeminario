import { describe, expect, it } from 'vitest';
import { Budget } from '../../src/domain/budget';
import { alertFor, evaluateBudget } from '../../src/domain/budget-status';
import { InvalidBudgetError, UnknownCategoryError } from '../../src/domain/errors';
import { ALERT_THRESHOLD_PERCENT } from '../../src/domain/rules';

describe('Budget entity', () => {
  it('creates a monthly budget for an existing category', () => {
    const budget = Budget.create('comida', 500);
    expect(budget.category).toBe('comida');
    expect(budget.monthlyAmount).toBe(500);
  });

  it('rejects a budget of zero or less', () => {
    expect(() => Budget.create('comida', 0)).toThrow(InvalidBudgetError);
    expect(() => Budget.create('comida', -10)).toThrow(InvalidBudgetError);
  });

  it('rejects a category that does not exist', () => {
    expect(() => Budget.create('viajes', 100)).toThrow(UnknownCategoryError);
  });
});

describe('Budget status', () => {
  it('uses the alert threshold of this system (70 + D1 = 76 %)', () => {
    expect(ALERT_THRESHOLD_PERCENT).toBe(76);
  });

  it('is SIN PRESUPUESTO when the category has no budget', () => {
    expect(evaluateBudget(300, undefined)).toBe('SIN PRESUPUESTO');
  });

  it('is OK below the alert threshold', () => {
    expect(evaluateBudget(75, 100)).toBe('OK');
  });

  it('is CERCA DEL LÍMITE exactly at the threshold and up to 100 %', () => {
    expect(evaluateBudget(76, 100)).toBe('CERCA DEL LÍMITE');
    expect(evaluateBudget(100, 100)).toBe('CERCA DEL LÍMITE');
  });

  it('is EXCEDIDO only when the budget is exceeded', () => {
    expect(evaluateBudget(100.01, 100)).toBe('EXCEDIDO');
  });

  it('turns only the two warning states into alerts', () => {
    expect(alertFor('EXCEDIDO')).toBe('EXCEDIDO');
    expect(alertFor('CERCA DEL LÍMITE')).toBe('CERCA DEL LÍMITE');
    expect(alertFor('OK')).toBeUndefined();
    expect(alertFor('SIN PRESUPUESTO')).toBeUndefined();
  });
});
