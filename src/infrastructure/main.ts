import { CliController } from '../adapters/cli/cli-controller';
import { JsonPresenter } from '../adapters/presenters/json-presenter';
import { TextPresenter } from '../adapters/presenters/text-presenter';
import { DefineBudget } from '../application/use-cases/define-budget';
import { ListExpenses } from '../application/use-cases/list-expenses';
import { MonthlySummary } from '../application/use-cases/monthly-summary';
import { RegisterExpense } from '../application/use-cases/register-expense';
import { OWNER_NAME, loadConfig } from './config';
import {
  JsonFileBudgetRepository,
  JsonFileExpenseRepository,
} from './persistence/json-file-repositories';
import { JsonFileStore } from './persistence/json-file-store';
import { SystemClock, UuidGenerator } from './system';

/**
 * Composition root: the ONLY place where the concrete classes are chosen and connected.
 * Everything else depends on interfaces.
 */
async function main(): Promise<void> {
  const config = loadConfig(process.argv.slice(2), process.env);

  const store = new JsonFileStore(config.dataFile);
  const expenses = new JsonFileExpenseRepository(store);
  const budgets = new JsonFileBudgetRepository(store);

  const presenter =
    config.format === 'json' ? new JsonPresenter(OWNER_NAME) : new TextPresenter(OWNER_NAME);

  const controller = new CliController(
    {
      defineBudget: new DefineBudget(budgets),
      registerExpense: new RegisterExpense(
        expenses,
        budgets,
        new SystemClock(),
        new UuidGenerator(),
      ),
      listExpenses: new ListExpenses(expenses),
      monthlySummary: new MonthlySummary(expenses, budgets),
    },
    presenter,
  );

  const result = await controller.run(config.args);
  console.log(result.output);
  process.exitCode = result.exitCode;
}

main().catch((error: unknown) => {
  console.error('Error inesperado:', error);
  process.exitCode = 2;
});
