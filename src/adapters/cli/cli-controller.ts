import type {
  DefineBudgetInput,
  DefineBudgetOutput,
  ListExpensesInput,
  ListExpensesOutput,
  MonthlySummaryInput,
  MonthlySummaryOutput,
  RegisterExpenseInput,
  RegisterExpenseOutput,
} from '../../application/dto';
import { DomainError } from '../../domain/errors';
import type { Presenter } from '../presenters/presenter';

/** The use cases that the console interface can run. */
export interface UseCases {
  defineBudget: { execute(input: DefineBudgetInput): Promise<DefineBudgetOutput> };
  registerExpense: { execute(input: RegisterExpenseInput): Promise<RegisterExpenseOutput> };
  listExpenses: { execute(input: ListExpensesInput): Promise<ListExpensesOutput> };
  monthlySummary: { execute(input: MonthlySummaryInput): Promise<MonthlySummaryOutput> };
}

export interface CliResult {
  output: string;
  exitCode: number;
}

export const COMMANDS = [
  'budget <categoria> <monto>                    Define el presupuesto mensual de una categoría',
  'add <monto> <categoria> <AAAA-MM-DD> <texto>  Registra un gasto',
  'list <AAAA-MM> [categoria]                    Lista los gastos de un mes',
  'summary <AAAA-MM>                             Resumen mensual por categoría',
  'help                                          Muestra esta ayuda',
  'Opción global: --format=text|json (o variable EXPENSES_FORMAT)',
];

class UsageError extends Error {}

/** Reads the command line, runs the matching use case and formats the answer. */
export class CliController {
  constructor(
    private readonly useCases: UseCases,
    private readonly presenter: Presenter,
  ) {}

  async run(args: string[]): Promise<CliResult> {
    try {
      return { output: await this.dispatch(args), exitCode: 0 };
    } catch (error) {
      if (error instanceof DomainError || error instanceof UsageError) {
        return { output: this.presenter.error(error.message), exitCode: 1 };
      }
      throw error;
    }
  }

  private async dispatch(args: string[]): Promise<string> {
    const [command, ...rest] = args;
    switch (command) {
      case 'budget': {
        const [category, amount] = rest;
        if (category === undefined || amount === undefined) {
          throw new UsageError('Uso: budget <categoria> <monto>');
        }
        const output = await this.useCases.defineBudget.execute({
          category,
          monthlyAmount: Number(amount),
        });
        return this.presenter.budgetDefined(output);
      }
      case 'add': {
        const [amount, category, date, ...description] = rest;
        if (amount === undefined || category === undefined || date === undefined) {
          throw new UsageError('Uso: add <monto> <categoria> <AAAA-MM-DD> <descripcion>');
        }
        const output = await this.useCases.registerExpense.execute({
          amount: Number(amount),
          category,
          date,
          description: description.join(' '),
        });
        return this.presenter.expenseRegistered(output);
      }
      case 'list': {
        const [month, category] = rest;
        if (month === undefined) throw new UsageError('Uso: list <AAAA-MM> [categoria]');
        const output = await this.useCases.listExpenses.execute({ month, category });
        return this.presenter.expenseList(output);
      }
      case 'summary': {
        const [month] = rest;
        if (month === undefined) throw new UsageError('Uso: summary <AAAA-MM>');
        const output = await this.useCases.monthlySummary.execute({ month });
        return this.presenter.monthlySummary(output);
      }
      case undefined:
      case 'help':
        return this.presenter.help(COMMANDS);
      default:
        throw new UsageError(
          `Comando desconocido: "${command}". Use "help" para ver los comandos.`,
        );
    }
  }
}
