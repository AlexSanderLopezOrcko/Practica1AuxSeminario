import type {
  DefineBudgetOutput,
  ListExpensesOutput,
  MonthlySummaryOutput,
  RegisterExpenseOutput,
} from '../../application/dto';
import type { Presenter } from './presenter';

/** JSON output. Every document includes the name of the owner of the system. */
export class JsonPresenter implements Presenter {
  constructor(private readonly ownerName: string) {}

  private document(type: string, result: unknown): string {
    return JSON.stringify({ owner: this.ownerName, type, result }, null, 2);
  }

  budgetDefined(output: DefineBudgetOutput): string {
    return this.document('budget_defined', output);
  }

  expenseRegistered(output: RegisterExpenseOutput): string {
    return this.document('expense_registered', output);
  }

  expenseList(output: ListExpensesOutput): string {
    return this.document('expense_list', output);
  }

  monthlySummary(output: MonthlySummaryOutput): string {
    return this.document('monthly_summary', output);
  }

  help(commands: string[]): string {
    return this.document('help', { commands });
  }

  error(message: string): string {
    return JSON.stringify({ owner: this.ownerName, type: 'error', error: message }, null, 2);
  }
}
