//  @ts-check

import { tanstackConfig } from "@tanstack/eslint-config"

export default [
  ...tanstackConfig,
  {
    files: ["src/**/*.{ts,tsx}"],
    linterOptions: {
      noInlineConfig: true,
      reportUnusedDisableDirectives: "error",
    },
    rules: {
      "@typescript-eslint/no-explicit-any": "error",
      "@typescript-eslint/no-import-type-side-effects": "error",
      "@typescript-eslint/consistent-type-assertions": [
        "error",
        { assertionStyle: "never" },
      ],
      complexity: ["warn", 12],
    },
  },
  {
    files: [
      "src/routes/**/*.{ts,tsx}",
      "src/components/**/*.{ts,tsx}",
      "src/ui/**/*.{ts,tsx}",
      "src/features/*/components/**/*.{ts,tsx}",
    ],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          paths: [
            {
              name: "postgres",
              message:
                "Client components and routes must not import postgres directly. Use TanStack Start Server Functions instead.",
            },
            {
              name: "drizzle-orm",
              message:
                "Client components and routes must not import drizzle-orm directly. Use TanStack Start Server Functions instead.",
            },
            {
              name: "axios",
              message:
                "Do not import axios. Use TanStack Start Server Functions or typed fetch instead.",
            },
          ],
          patterns: [
            {
              group: ["node:*", "@/core/server/*"],
              message:
                "Client components and routes must not import Node built-ins or server modules directly. Use TanStack Start Server Functions instead.",
            },
          ],
        },
      ],
    },
  },
  {
    ignores: [
      ".output/**",
      "dist/**",
      "dist-ssr/**",
      "node_modules/**",
      "docker/**",
      "coverage/**",
      "specs/**",
      ".tanstack/**",
      ".nitro/**",
      ".vinxi/**",
      ".wrangler/**",
      ".antigravitycli/**",
      ".gemini/**",
      ".specify/**",
      "src/routeTree.gen.ts",
    ],
  },
]
