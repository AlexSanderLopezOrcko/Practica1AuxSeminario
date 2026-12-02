import { describe, expect, it } from 'vitest';
import { CliController } from '../../src/adapters/cli/cli-controller';
import { JsonPresenter } from '../../src/adapters/presenters/json-presenter';
import { TextPresenter } from '../../src/adapters/presenters/text-presenter';
import { buildSystem } from '../support/fixtures';

const OWNER = 'Alex Sander Lopez Orcko';

const textController = () => new CliController(buildSystem(), new TextPresenter(OWNER));

describe('Console controller', () => {
  it('defines a budget from the command line', async () => {
    const result = await textController().run(['budget', 'comida', '500']);
    expect(result.exitCode).toBe(0);
    expect(result.output).toContain('Presupuesto mensual: 500.00 Bs');
  });

  it('registers an expense and shows the alert', async () => {
    const controller = textController();
    await controller.run(['budget', 'comida', '500']);
    const result = await controller.run([
      'add',
      '380',
      'comida',
      '2026-12-01',
      'Compras',
      'mercado',
    ]);
    expect(result.exitCode).toBe(0);
    expect(result.output).toContain('Compras mercado');
    expect(result.output).toContain('ALERTA: CERCA DEL LÍMITE');
  });

  it('lists the expenses of a month and the summary', async () => {
    const controller = textController();
    await controller.run(['add', '50', 'transporte', '2026-12-01', 'Micro']);
    const list = await controller.run(['list', '2026-12', 'transporte']);
    const summary = await controller.run(['summary', '2026-12']);
    expect(list.output).toContain('Micro');
    expect(summary.output).toContain('Resumen mensual 2026-12');
  });

  it('answers a clear message for each rejected expense and exits with code 1', async () => {
    const controller = textController();
    const tooBig = await controller.run(['add', '700.01', 'comida', '2026-12-01', 'Cena']);
    const unknown = await controller.run(['add', '20', 'viajes', '2026-12-01', 'Taxi']);
    const future = await controller.run(['add', '20', 'comida', '2026-12-31', 'Cena']);

    expect(tooBig.exitCode).toBe(1);
    expect(tooBig.output).toContain('700 Bs');
    expect(unknown.output).toContain('La categoría "viajes" no existe');
    expect(future.output).toContain('no puede ser futura');
  });

  it('explains how to use a command when arguments are missing or the command is unknown', async () => {
    const controller = textController();
    expect((await controller.run(['budget', 'comida'])).output).toContain('Uso: budget');
    expect((await controller.run(['volar'])).output).toContain('Comando desconocido');
    expect((await controller.run([])).output).toContain('Comandos disponibles');
  });

  it('answers in JSON when it uses the JSON presenter', async () => {
    const controller = new CliController(buildSystem(), new JsonPresenter(OWNER));
    const ok = await controller.run(['budget', 'salud', '200']);
    const bad = await controller.run(['budget', 'salud', '0']);
    expect(JSON.parse(ok.output).result.category).toBe('salud');
    expect(JSON.parse(bad.output).error).toContain('mayor que cero');
  });
});
