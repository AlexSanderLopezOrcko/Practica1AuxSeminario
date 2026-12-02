# Expense Tracker (Clean Architecture)

A personal expense tracker for the console. It registers expenses, defines a monthly budget per category and warns when a category is close to (or over) its budget.

The project is organized with **Clean Architecture** (four layers) and written in **TypeScript** on **Node.js**.

**Author:** Alex Sander Lopez Orcko

## Use cases

| #   | Use case         | Command                                       |
| --- | ---------------- | --------------------------------------------- |
| 1   | Define budget    | `budget <category> <amount>`                  |
| 2   | Register expense | `add <amount> <category> <YYYY-MM-DD> <text>` |
| 3   | List expenses    | `list <YYYY-MM> [category]`                   |
| 4   | Monthly summary  | `summary <YYYY-MM>`                           |

## Business rules

All of them live in the core (`src/domain` and `src/application`):

- An expense amount must be greater than zero and not exceed the **maximum per expense: 700 Bs**.
- The category must be one of the five categories: `comida`, `transporte`, `educacion`, `salud`, `ocio`.
- The date of an expense cannot be in the future.
- When an expense is registered, the accumulated total of its category in the month of the expense (including the new one) is compared with the category budget:
  - above 100 % of the budget -> alert `EXCEDIDO`;
  - otherwise, at or above the **alert threshold: 76 %** -> alert `CERCA DEL LÍMITE`;
  - in both cases the expense is still registered. Without a budget there is no alert.
- The monthly summary shows, per category, one of: `OK`, `CERCA DEL LÍMITE`, `EXCEDIDO` or `SIN PRESUPUESTO`.

The two personalized values (threshold 76 % and maximum 700 Bs) are defined only once, in [`src/domain/rules.ts`](src/domain/rules.ts). They are computed from the last two digits of the author's ID (D1 = 6, D2 = 6): `70 + D1` and `(D2 + 1) * 100`.

## Tools and exact versions

| Tool               | Version | Purpose                                |
| ------------------ | ------- | -------------------------------------- |
| Node.js            | 24.21.0 | Runtime                                |
| npm                | 11.19.0 | Package manager                        |
| TypeScript         | 6.0.3   | Language and type checking             |
| tsx                | 4.23.15 | Runs TypeScript directly               |
| Vitest             | 5.1.2   | Test framework                         |
| Prettier           | 3.10.1  | Formatter                              |
| ESLint             | 10.16.0 | Linter (with typescript-eslint 8.74.0) |
| dependency-cruiser | 18.9.0  | Checks the dependency rule             |
| Git                | 2.55.0  | Version control                        |

Persistence uses a **JSON file** (no database server is needed).

## Getting started

```bash
git clone https://github.com/AlexSanderLopezOrcko/Practica1AuxSeminario.git
cd Practica1AuxSeminario
npm ci
```

### Run the system

```bash
npm start -- budget comida 500
npm start -- add 120 comida 2026-12-01 Lunch with friends
npm start -- list 2026-12
npm start -- summary 2026-12
npm start -- summary 2026-12 --format=json
```

Without arguments (or with `help`) it prints the list of commands.

### Run tests, formatter, linter and dependency check

```bash
npm test              # automatic tests (Vitest)
npm run format        # format the code (Prettier, writes files)
npm run format:check  # check the format only
npm run lint          # linter (ESLint)
npm run typecheck     # TypeScript type check
npm run deps:check    # verify that the core does not import outer layers
```

## Configuration

No file or variable is required: the system starts with the defaults. Optionally:

| Variable / option    | Default                | Meaning                                                 |
| -------------------- | ---------------------- | ------------------------------------------------------- |
| `EXPENSES_DATA_FILE` | `./data/expenses.json` | File where expenses and budgets are stored              |
| `EXPENSES_FORMAT`    | `text`                 | Output format: `text` or `json`                         |
| `--format=json`      | -                      | Same as above, for one command (wins over the variable) |

The `data/` folder is created automatically and is ignored by Git.

## Folder structure

```text
expense-tracker/
├── src/
│   ├── domain/            # Entities and business rules (no imports from other layers)
│   ├── application/       # Use cases, DTOs and the repository interfaces (ports)
│   ├── adapters/          # In-memory repositories, presenters (text/JSON), console controller
│   └── infrastructure/    # File system persistence, system clock, configuration, composition root
├── tests/                 # Unit and integration tests
├── docs/                  # Architecture diagram
├── .github/workflows/     # CI pipeline (GitHub Actions)
├── .dependency-cruiser.cjs
├── eslint.config.js
├── vitest.config.ts
└── README.md
```

## Layer diagram

Source code dependencies only point inwards (the **dependency rule**):

```mermaid
flowchart LR
    I["infrastructure<br/>(file storage, clock, main)"] --> A["adapters<br/>(repositories, presenters, CLI)"]
    A --> U["application<br/>(use cases, DTOs, ports)"]
    U --> D["domain<br/>(entities, rules)"]
    I --> U
    I --> D
    A --> D
```

More details in [`docs/architecture.md`](docs/architecture.md).

## Continuous integration

The workflow in [`.github/workflows/ci.yml`](.github/workflows/ci.yml) runs on every push to `main` and on pull requests: install, format check, lint, type check, tests and dependency check.

## Sources consulted

- Robert C. Martin, _Clean Architecture: A Craftsman's Guide to Software Structure and Design_.
- Robert C. Martin, "The Clean Architecture": <https://blog.cleancoder.com/uncle-bob/2012/08/13/the-clean-architecture.html>
- Vitest documentation: <https://vitest.dev>
- dependency-cruiser documentation: <https://github.com/sverweij/dependency-cruiser>
- TypeScript documentation: <https://www.typescriptlang.org/docs/>
- ESLint (flat config) documentation: <https://eslint.org/docs/latest/use/configure/configuration-files>
- Prettier documentation: <https://prettier.io/docs/>
- Node.js documentation: <https://nodejs.org/docs/latest/api/>
