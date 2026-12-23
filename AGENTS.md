# AGENTS.md

Operational guide and coding rules for agents and contributors working in **Fincore**.
For foundational mandates and architectural principles, read [CONSTITUTION.md](CONSTITUTION.md).
For pre-merge review criteria, read [REVIEW.md](REVIEW.md).

## Architecture & Constitution

- Follow [CONSTITUTION.md](CONSTITUTION.md) strictly across the layered structure: `src/core/`, `src/ui/`, `src/pattern/`, `src/layouts/`, `src/features/`, and `src/routes/`.
- **Thin routes:** Keep `src/routes/` limited to orchestration (guards, prefetching, composition). Place business logic in `src/features/`.
- **Feature isolation:** Keep features self-contained and modular, with server functions in `src/features/*/functions.ts` or `src/core/server/`.
- **Privacy First & CasaOS compatibility:** Keep all data local (no third-party trackers, telemetry, or external cloud dependencies) and preserve Docker 1-click install compatibility.

## Coding Rules

- Each file must contain a single component. Do not declare multiple React components in the same file.
- Do not use `any` or `as` for type casting. All types must be properly typed and derived using TypeScript.
- Do not declare inline functions or methods inside JSX props (e.g. `onClick`, `onChange`, `onPress`, `onSuccess`). Extract event handlers into named functions before the `return` statement.
- Do not use inline ESLint disable comments (e.g. `eslint-disable`) to bypass lint rules. Fix the underlying issue instead (enforced by `linterOptions.noInlineConfig: true` in `eslint.config.js`).
- Avoid adding third-party libraries whenever possible. Prefer native language, platform, and existing tooling capabilities before introducing a new dependency.
- Do not abbreviate variable, parameter, or function names (e.g. use `error` instead of `err`, `event` instead of `e`). Always use full, descriptive names.
- Prefix functions called from events (event handlers and event callback props) with `on` (e.g. `onFormSubmit`, `onLanguageChange`, `onLogout`).
- Prefix boolean variables, props, and state with `is` (e.g. `isAuthenticated`, `isModalOpen`, `isSubmitting`).

## Live Stack

| Area | Use | Do Not Use |
| :--- | :--- | :--- |
| **UI** | React 19, TanStack Start / Router / Form, Tailwind CSS v4, HeroUI v3 (`@heroui/react`, compound components), `lucide-react`, `i18next` (`t(...)`) | Mixing `shadcn/ui`, stray inline CSS, or hardcoded UI strings/labels without `t(...)` |
| **Backend & DB** | TanStack Start Server Functions (`src/core/server/` and `src/features/*/functions.ts`), Drizzle ORM, `postgres` (`postgres-js`) | Importing `drizzle-orm`, `postgres`, `axios`, `node:*`, or `@/core/server/*` in client components or routes |
| **Contracts & Money** | Valibot schemas at boundaries; monetary values strictly in integer cents (`valueInCents`, formatted only at the UI edge via `formatCentsToCurrency` / parsed via `parseToCents` in `src/lib/formatters.ts`) | Zod or floating-point math for monetary values |
| **Tests** | Vitest + Testing Library co-located in `__specs__/` directories | Scattering tests outside `__specs__/` or skipping edge-case coverage |
| **Package Manager** | `pnpm` exclusively | `npm` or `yarn` |

## Verification Loop

- **During development:** `pnpm verify:fast` (`format:check` + `typecheck` + `lint` + `test`).
- **Before PR / merge:** `pnpm verify:full` (`verify:fast` + `build`).

## Never Fix Twice Loop

1. Fix the root cause and add a regression test in the relevant `__specs__/` directory.
2. Promote the lesson into a deterministic guardrail (an ESLint rule, a strict TypeScript type, or one concise rule in `docs/ui/` or `REVIEW.md`).

## Context Routing (Progressive Disclosure)

- For **UI tasks** (`.tsx`, `src/styles.css`), read `docs/ui/index.md` first (when available) and load only the docs relevant to the task. Do not copy entire legacy screens as templates.
- Do **not** load `docs/ui/` for purely backend, schema, migration, or CI/CD tasks.

## Code Review

Run every change through the two-axis checklist and verdict format in [REVIEW.md](REVIEW.md) before merging.
