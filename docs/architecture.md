# Architecture

The project has four layers. Each layer only depends on the layers inside it.

```text
+--------------------------------------------------------------+
| infrastructure   file storage, system clock, config, main    |
|  +--------------------------------------------------------+  |
|  | adapters   repositories, presenters (text/JSON), CLI   |  |
|  |  +--------------------------------------------------+  |  |
|  |  | application   use cases, DTOs, repository ports  |  |  |
|  |  |  +--------------------------------------------+  |  |  |
|  |  |  | domain   entities and business rules       |  |  |  |
|  |  |  +--------------------------------------------+  |  |  |
|  |  +--------------------------------------------------+  |  |
|  +--------------------------------------------------------+  |
+--------------------------------------------------------------+
```

## Layers

| Layer                       | Folder               | Contains                                                                                                     | Depends on              |
| --------------------------- | -------------------- | ------------------------------------------------------------------------------------------------------------ | ----------------------- |
| Entities                    | `src/domain`         | `Expense`, `Budget`, budget status rules, business constants (76 %, 700 Bs, categories), errors              | Nothing                 |
| Use cases                   | `src/application`    | The four use cases, DTOs, and the interfaces `ExpenseRepository`, `BudgetRepository`, `Clock`, `IdGenerator` | `domain`                |
| Interface adapters          | `src/adapters`       | In-memory repositories, `TextPresenter`, `JsonPresenter`, `CliController`                                    | `application`, `domain` |
| Frameworks / infrastructure | `src/infrastructure` | JSON file repositories, system clock, UUID generator, configuration, composition root (`main.ts`)            | all inner layers        |

## The dependency rule

Source code dependencies can only point inwards. This is verified automatically with
`npm run deps:check` ([dependency-cruiser](../.dependency-cruiser.cjs)), which fails if:

- `domain` imports `application`, `adapters` or `infrastructure`;
- `domain` or `application` import Node.js modules or npm packages;
- `application` imports `adapters` or `infrastructure`;
- `adapters` imports `infrastructure`;
- there is a circular dependency.

## Flow of a request

```text
console arguments
      |
      v
CliController (adapters) --> use case (application) --> entities (domain)
      |                              |
      |                              +--> repository interface --> JsonFile*Repository (infrastructure)
      v
Presenter (text / JSON) --> console output
```

The only place where concrete classes are chosen and connected is
[`src/infrastructure/main.ts`](../src/infrastructure/main.ts) (the composition root).
