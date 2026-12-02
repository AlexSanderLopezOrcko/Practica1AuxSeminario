import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';

export interface StoredExpense {
  id: string;
  amount: number;
  category: string;
  date: string;
  description: string;
}

export interface StoredBudget {
  category: string;
  monthlyAmount: number;
}

export interface StoreData {
  budgets: StoredBudget[];
  expenses: StoredExpense[];
}

/**
 * Reads and writes the whole data file (JSON). It is the only place that knows about the
 * file system. A missing file is treated as an empty store.
 */
export class JsonFileStore {
  constructor(private readonly filePath: string) {}

  async read(): Promise<StoreData> {
    try {
      const text = await readFile(this.filePath, 'utf8');
      const parsed = JSON.parse(text) as Partial<StoreData>;
      return { budgets: parsed.budgets ?? [], expenses: parsed.expenses ?? [] };
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') return { budgets: [], expenses: [] };
      throw error;
    }
  }

  /** Writes to a temporary file first and then renames it, so the data file is never half-written. */
  async write(data: StoreData): Promise<void> {
    await mkdir(dirname(this.filePath), { recursive: true });
    const temporary = `${this.filePath}.tmp`;
    await writeFile(temporary, `${JSON.stringify(data, null, 2)}\n`, 'utf8');
    await rename(temporary, this.filePath);
  }
}
