import { join } from 'node:path';

/** Full name of the owner of the system. It is shown in every report. */
export const OWNER_NAME = 'Alex Sander Lopez Orcko';

export type OutputFormat = 'text' | 'json';

export interface Config {
  format: OutputFormat;
  dataFile: string;
  /** Command line arguments without the global options. */
  args: string[];
}

/**
 * Reads the configuration. The output format comes from `--format=json|text`
 * (or `--format json`) and, if absent, from EXPENSES_FORMAT. The data file comes from
 * EXPENSES_DATA_FILE and defaults to ./data/expenses.json.
 */
export function loadConfig(argv: string[], env: Record<string, string | undefined>): Config {
  let format: string | undefined = env.EXPENSES_FORMAT;
  const args: string[] = [];

  for (let i = 0; i < argv.length; i += 1) {
    const current = argv[i] as string;
    if (current.startsWith('--format=')) {
      format = current.slice('--format='.length);
    } else if (current === '--format') {
      format = argv[i + 1];
      i += 1;
    } else {
      args.push(current);
    }
  }

  return {
    format: format?.toLowerCase() === 'json' ? 'json' : 'text',
    dataFile: env.EXPENSES_DATA_FILE ?? join(process.cwd(), 'data', 'expenses.json'),
    args,
  };
}
