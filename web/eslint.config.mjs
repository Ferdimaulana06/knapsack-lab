import js from "@eslint/js";
import jsxA11y from "eslint-plugin-jsx-a11y";
import tseslint from "typescript-eslint";

export default tseslint.config(
  {
    ignores: [
      "dist/**",
      ".astro/**",
      "node_modules/**",
      "playwright-report/**",
      "test-results/**",
      "public/pyodide/**",
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ["*.mjs", "scripts/**/*.mjs"],
    languageOptions: {
      globals: {
        process: "readonly",
        console: "readonly",
      },
    },
  },
  {
    files: ["src/**/*.{ts,tsx}"],
    plugins: {
      "jsx-a11y": jsxA11y,
    },
    rules: {
      ...jsxA11y.flatConfigs.recommended.rules,
    },
  },
  {
    files: ["src/core/**/*.ts"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: [
                "../workers/*",
                "../lab/*",
                "../components/*",
                "../pages/*",
                "../layouts/*",
                "../content/*",
                "react",
                "react-dom",
                "astro*",
              ],
              message: "core/ must remain pure and cannot import UI, workers, or frameworks.",
            },
          ],
        },
      ],
    },
  },
  {
    files: ["src/workers/**/*.ts"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: [
                "../lab/*",
                "../components/*",
                "../pages/*",
                "../layouts/*",
                "react",
                "react-dom",
                "astro*",
              ],
              message: "workers/ may only import from core/.",
            },
          ],
        },
      ],
    },
  },
  {
    files: ["src/lab/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["../pages/*", "../layouts/*"],
              message: "lab/ cannot import from pages/ or layouts/.",
            },
          ],
        },
      ],
    },
  },
);
