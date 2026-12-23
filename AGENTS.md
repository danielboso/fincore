# Rules
- Each file must contain a single component. Do not declare multiple React components in the same file.
- Do not use `any` or `as` for type casting. All types must be properly typed and derived using TypeScript.
- Do not declare inline functions or methods inside JSX props (e.g. `onClick`, `onChange`). Extract event handlers into named functions before the `return` statement.
- Do not use inline ESLint disable comments (e.g. `eslint-disable`) to bypass lint rules. Fix the underlying issue instead.
- Avoid adding third-party libraries whenever possible. Prefer native language, platform, and existing tooling capabilities before introducing a new dependency.
- Do not abbreviate variable, parameter, or function names (e.g. use `error` instead of `err`, `event` instead of `e`). Always use full, descriptive names.
- Prefix functions called from events (event handlers and event callback props) with `on` (e.g. `onFormSubmit`, `onLanguageChange`, `onLogout`).
- Prefix boolean variables, props, and state with `is` (e.g. `isAuthenticated`, `isModalOpen`, `isSubmitting`).
