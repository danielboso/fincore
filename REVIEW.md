# REVIEW.md

Pre-merge review checklist for **Fincore**.
Reviews evaluate every change along two independent axes: **Axis A (Standards, Architecture & Security)** and **Axis B (Spec Adherence & Scope)**.

For coding conventions and stack mandates, see [AGENTS.md](AGENTS.md) and [CONSTITUTION.md](CONSTITUTION.md).

## Severity Tags

- `[BLOCKER]` — Prevents merge. Must be resolved before approval.
- `[SUGGESTION]` — Non-blocking improvement for clarity, cohesion, or maintainability.
- `[AUTOMATION GAP]` — Rule violated that should be caught automatically by ESLint, `tsc`, Vitest, or CI.

## Axis A — Quality, Architecture & Security (`[BLOCKER]`)

- **Zero silent bypasses:** No `any`, `as`, `@ts-ignore`, `@ts-expect-error`, or inline `eslint-disable` comments (reinforced by `linterOptions.noInlineConfig: true` in `eslint.config.js`).
- **`AGENTS.md` compliance:**
  - Single React component per file.
  - No inline functions or methods in JSX props (e.g. `onClick`, `onChange`, `onPress`, `onSuccess`).
  - No abbreviated variable, parameter, or function names (e.g. `err`, `e`, `val`, `tx`).
  - `on` prefix for event handlers and event callback props.
  - `is` prefix for boolean variables, props, and state.
  - No unnecessary third-party libraries when native language, platform, or existing tooling suffices.
  - 100% of user-facing UI strings and `aria-label` attributes routed through `i18next` (`t(...)`).
- **Money & contracts:** All ingress/egress validated at the boundary with Valibot schemas. Monetary values represented strictly as integer cents (`valueInCents`), never floats, and formatted/parsed only at the UI boundary (`formatCentsToCurrency` / `parseToCents` in `src/lib/formatters.ts`).
- **Real co-located tests:** Changes include tests in co-located `__specs__/` directories exercising edge cases and error paths through public interfaces.
- **Server/client boundary & tenant isolation:** Client components and routes do not import `drizzle-orm`, `postgres`, `axios`, `node:*`, or `@/core/server/*`. Server functions enforce session and user isolation (`getSession()` + `session.user.id`).
- **Privacy First:** Zero third-party trackers, analytics, telemetry, or external cloud dependencies.
- **UI Hardening** *(when `.tsx` or `src/styles.css` files are touched)*: Adherence to `docs/ui/index.md` — max 1 `variant="primary"` CTA per fold/modal, `tabular-nums` on monetary and numeric values, touch target `>= 40x40px`, no nested alerts inside KPI cards, and no native `window.confirm()` in new code.
- **Sanitized visual evidence:** Any screenshot attached to a PR contains fictitious/synthetic data only (no real personal or financial data).
- **Risk-based governance:** Mandatory human review for any change touching:
  - `src/core/server/`
  - `drizzle/` schemas or migrations
  - Auth (`src/core/auth*`, `src/features/auth/`)
  - `Dockerfile`, `docker-compose*.yml`, or `Jenkinsfile`

## Axis B — Spec Adherence & Scope (`[BLOCKER]`)

- **Acceptance criteria met:** Every requirement and acceptance criterion in the spec or task is satisfied and verified.
- **Zero scope creep:** No unrelated refactors, formatting churn, or extra features outside the task scope; split those into separate PRs.

## Reviewer Output Format

```markdown
Standards — Verdict: APPROVE | REQUEST_CHANGES
Spec — Verdict: PASS | FAIL

### Findings
- [BLOCKER] `path/to/file.ts:42` — Concrete issue and required fix.
- [SUGGESTION] `path/to/file.tsx:18` — Optional improvement.
- [AUTOMATION GAP] `path/to/file.ts:10` — Guardrail to add in ESLint / `tsc` / Vitest / CI.
```

> If a section has no findings, state `None.` explicitly. Every finding must include a severity tag and `path/to/file:line`.
