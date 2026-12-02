import type {
  DefineBudgetOutput,
  ListExpensesOutput,
  MonthlySummaryOutput,
  RegisterExpenseOutput,
} from '../../application/dto';
import { ALERT_THRESHOLD_PERCENT } from '../../domain/rules';
import type { Presenter } from './presenter';

const bs = (amount: number): string => `${amount.toFixed(2)} Bs`;

/** Human readable output. Every report starts with the name of the owner of the system. */
export class TextPresenter implements Presenter {
  constructor(private readonly ownerName: string) {}

  private header(title: string): string {
    const line = `Control de gastos personales - ${this.ownerName}`;
    return [line, '='.repeat(line.length), title].join('\n');
  }

  budgetDefined(output: DefineBudgetOutput): string {
    return [
      this.header('Presupuesto definido'),
      `Categoría: ${output.category}`,
      `Presupuesto mensual: ${bs(output.monthlyAmount)}`,
    ].join('\n');
  }

  expenseRegistered(output: RegisterExpenseOutput): string {
    const lines = [
      this.header('Gasto registrado'),
      `${bs(output.amount)} en ${output.category} (${output.date}) - ${output.description}`,
    ];
    if (output.budget === null) {
      lines.push(`Total del mes en ${output.category}: ${bs(output.monthTotal)} (sin presupuesto)`);
    } else {
      const used = (output.monthTotal / output.budget) * 100;
      lines.push(
        `Total del mes en ${output.category}: ${bs(output.monthTotal)} de ${bs(output.budget)}`,
        `Presupuesto usado: ${used.toFixed(1)} %`,
      );
    }
    if (output.alert !== null) {
      lines.push(`ALERTA: ${output.alert} (umbral de alerta: ${ALERT_THRESHOLD_PERCENT} %)`);
    }
    return lines.join('\n');
  }

  expenseList(output: ListExpensesOutput): string {
    const filter = output.category === null ? 'todas las categorías' : output.category;
    const lines = [this.header(`Gastos de ${output.month} (${filter})`)];
    if (output.expenses.length === 0) {
      lines.push('No hay gastos registrados.');
    } else {
      for (const e of output.expenses) {
        lines.push(
          `${e.date}  ${e.category.padEnd(11)} ${bs(e.amount).padStart(12)}  ${e.description}`,
        );
      }
    }
    lines.push(`Total: ${bs(output.total)}`);
    return lines.join('\n');
  }

  monthlySummary(output: MonthlySummaryOutput): string {
    const lines = [
      this.header(`Resumen mensual ${output.month}`),
      'Categoría    Gastado      Presupuesto  Restante     Estado',
    ];
    for (const c of output.categories) {
      const budget = c.budget === null ? '-' : bs(c.budget);
      const remaining = c.remaining === null ? '-' : bs(c.remaining);
      lines.push(
        `${c.category.padEnd(12)} ${bs(c.spent).padEnd(12)} ${budget.padEnd(12)} ${remaining.padEnd(12)} ${c.status}`,
      );
    }
    return lines.join('\n');
  }

  help(commands: string[]): string {
    return [this.header('Comandos disponibles'), ...commands].join('\n');
  }

  error(message: string): string {
    return `ERROR: ${message}`;
  }
}
