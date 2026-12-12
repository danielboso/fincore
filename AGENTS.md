# Rules
- Each file must contain a single component. Do not declare multiple React components in the same file.
- Do not use `any` or `as` for type casting. All types must be properly typed and derived using TypeScript.
- Do not declare inline functions or methods inside JSX props (e.g. `onClick`, `onChange`). Extract event handlers into named functions before the `return` statement.
