import { CATEGORIES } from './rules';

/** Base class of every business error. The message is meant to be shown to the user. */
export class DomainError extends Error {
  constructor(
    readonly code: string,
    message: string,
  ) {
    super(message);
    this.name = new.target.name;
  }
}

export class InvalidAmountError extends DomainError {
  constructor() {
    super('INVALID_AMOUNT', 'El monto del gasto debe ser un número mayor que cero.');
  }
}

export class AmountExceedsMaximumError extends DomainError {
  constructor(maximum: number) {
    super(
      'AMOUNT_EXCEEDS_MAXIMUM',
      `El monto del gasto no puede superar el máximo permitido de ${maximum} Bs.`,
    );
  }
}

export class UnknownCategoryError extends DomainError {
  constructor(category: string) {
    super(
      'UNKNOWN_CATEGORY',
      `La categoría "${category}" no existe. Categorías válidas: ${CATEGORIES.join(', ')}.`,
    );
  }
}

export class InvalidDateError extends DomainError {
  constructor(date: string) {
    super('INVALID_DATE', `La fecha "${date}" no es válida. Use el formato AAAA-MM-DD.`);
  }
}

export class FutureDateError extends DomainError {
  constructor(date: string) {
    super('FUTURE_DATE', `La fecha del gasto (${date}) no puede ser futura.`);
  }
}

export class InvalidBudgetError extends DomainError {
  constructor() {
    super('INVALID_BUDGET', 'El presupuesto mensual debe ser un número mayor que cero.');
  }
}

export class InvalidMonthError extends DomainError {
  constructor(month: string) {
    super('INVALID_MONTH', `El mes "${month}" no es válido. Use el formato AAAA-MM.`);
  }
}
