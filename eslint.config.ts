import js from "@eslint/js";
import { defineConfig } from "eslint/config";
import importX from "eslint-plugin-import-x";
import jestPlugin from "eslint-plugin-jest";
import jsdoc from "eslint-plugin-jsdoc";
import noComments from "eslint-plugin-no-comments";
import promise from "eslint-plugin-promise";
import reactHooks from "eslint-plugin-react-hooks";
import reactX from "eslint-plugin-react-x";
import regexp from "eslint-plugin-regexp";
import security from "eslint-plugin-security";
import sonarjs from "eslint-plugin-sonarjs";
import testingLibrary from "eslint-plugin-testing-library";
import unicorn from "eslint-plugin-unicorn";
import globals from "globals";
import tseslint from "typescript-eslint";

const defaultExportAllow = [
  "src/app/**/*.{ts,tsx}",
  "app.config.ts",
  "eslint.config.ts",
  "jest.config.ts",
  "automation/playwright.config.ts",
  "automation/playwright.seo.config.ts",
];

/**
 * ESLint flat configuration for the repository.
 */
export default defineConfig(
  {
    ignores: [
      "node_modules/**",
      "dist/**",
      "coverage/**",
      "docs/api/**",
      "playwright-report/**",
      "pnpm-lock.yaml",
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.strictTypeChecked,
  ...tseslint.configs.stylisticTypeChecked,
  reactX.configs["recommended-typescript"],
  reactHooks.configs.flat["recommended-latest"] ?? {},
  unicorn.configs.recommended,
  sonarjs.configs.recommended,
  promise.configs["flat/recommended"],
  regexp.configs["flat/recommended"],
  security.configs.recommended,
  {
    linterOptions: {
      noInlineConfig: true,
    },
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
      globals: {
        ...globals.node,
        ...globals.browser,
      },
    },
    plugins: {
      "import-x": importX,
      jsdoc,
      "no-comments": noComments,
    },
    rules: {
      "@typescript-eslint/no-explicit-any": "error",
      "import-x/no-cycle": "error",
      "import-x/no-default-export": "error",
      "import-x/no-extraneous-dependencies": [
        "error",
        {
          devDependencies: [
            "**/*.test.ts",
            "**/*.test.tsx",
            "tests/**",
            "automation/**",
            "scripts/**",
            "eslint.config.ts",
            "jest.config.ts",
            "app.config.ts",
          ],
        },
      ],
      "jsdoc/require-jsdoc": [
        "error",
        {
          publicOnly: true,
          require: {
            FunctionDeclaration: true,
            MethodDefinition: false,
            ClassDeclaration: true,
            ArrowFunctionExpression: false,
            FunctionExpression: false,
          },
          contexts: [
            "ExportNamedDeclaration > FunctionDeclaration",
            "ExportDefaultDeclaration > FunctionDeclaration",
            "ExportNamedDeclaration > TSTypeAliasDeclaration",
            "ExportNamedDeclaration > TSInterfaceDeclaration",
            "ExportNamedDeclaration > ClassDeclaration",
          ],
        },
      ],
      "jsdoc/require-param": "error",
      "jsdoc/require-param-description": "error",
      "jsdoc/require-returns": "error",
      "jsdoc/require-returns-description": "error",
      "jsdoc/require-description": "error",
      "no-comments/disallowComments": [
        "error",
        {
          allow: ["/^\\*\\s?[Tt]odo\\b/", "/^\\*"],
        },
      ],
      "unicorn/prevent-abbreviations": "off",
      "unicorn/filename-case": "off",
      "unicorn/no-null": "off",
      "unicorn/prefer-module": "off",
    },
  },
  {
    files: defaultExportAllow,
    rules: {
      "import-x/no-default-export": "off",
    },
  },
  {
    files: ["tests/**/*.{ts,tsx}"],
    ...jestPlugin.configs["flat/recommended"],
    ...testingLibrary.configs["flat/react"],
  },
  {
    files: ["**/*.{ts,tsx}"],
    rules: {
      "jsdoc/require-jsdoc": [
        "error",
        {
          publicOnly: true,
          require: {
            FunctionDeclaration: false,
            MethodDefinition: false,
            ClassDeclaration: false,
            ArrowFunctionExpression: false,
            FunctionExpression: false,
          },
          checkConstructors: false,
          contexts: [
            "ExportNamedDeclaration > FunctionDeclaration",
            "ExportDefaultDeclaration > FunctionDeclaration",
            "ExportNamedDeclaration > FunctionExpression",
            "ExportDefaultDeclaration > FunctionExpression",
            "ExportNamedDeclaration > ArrowFunctionExpression",
            "ExportDefaultDeclaration > ArrowFunctionExpression",
            "ExportNamedDeclaration > TSTypeAliasDeclaration",
            "ExportNamedDeclaration > TSInterfaceDeclaration",
            "ExportNamedDeclaration > ClassDeclaration",
            "ExportDefaultDeclaration > ClassDeclaration",
          ],
        },
      ],
    },
  },
  {
    files: [
      "**/*.ts",
      "**/*.tsx",
      "!**/src/app/**",
      "!app.config.ts",
      "!eslint.config.ts",
      "!jest.config.ts",
      "!automation/playwright.config.ts",
      "!automation/playwright.seo.config.ts",
    ],
    rules: {
      "import-x/no-default-export": "error",
    },
  },
);
