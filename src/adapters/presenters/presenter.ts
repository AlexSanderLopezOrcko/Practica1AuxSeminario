import type {
  DefineBudgetOutput,
  ListExpensesOutput,
  MonthlySummaryOutput,
  RegisterExpenseOutput,
} from '../../application/dto';

/** Turns the output of the use cases into text for the user. */
export interface Presenter {
  budgetDefined(output: DefineBudgetOutput): string;
  expenseRegistered(output: RegisterExpenseOutput): string;
  expenseList(output: ListExpensesOutput): string;
  monthlySummary(output: MonthlySummaryOutput): string;
  help(commands: string[]): string;
  error(message: string): string;
}
