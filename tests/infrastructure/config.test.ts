import { describe, expect, it } from 'vitest';
import { loadConfig } from '../../src/infrastructure/config';

describe('loadConfig', () => {
  it('uses the text format by default and removes nothing from the arguments', () => {
    const config = loadConfig(['summary', '2026-12'], {});
    expect(config.format).toBe('text');
    expect(config.args).toEqual(['summary', '2026-12']);
  });

  it('reads the format from the --format option, in both spellings', () => {
    expect(loadConfig(['--format=json', 'summary', '2026-12'], {})).toMatchObject({
      format: 'json',
      args: ['summary', '2026-12'],
    });
    expect(loadConfig(['summary', '2026-12', '--format', 'json'], {}).format).toBe('json');
  });

  it('reads the format and the data file from environment variables', () => {
    const config = loadConfig([], {
      EXPENSES_FORMAT: 'json',
      EXPENSES_DATA_FILE: 'mis-datos.json',
    });
    expect(config.format).toBe('json');
    expect(config.dataFile).toBe('mis-datos.json');
  });

  it('lets the --format option win over the environment variable', () => {
    expect(loadConfig(['--format=text'], { EXPENSES_FORMAT: 'json' }).format).toBe('text');
  });
});
