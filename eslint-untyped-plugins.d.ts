declare module "eslint-plugin-no-comments" {
  import type { ESLint } from "eslint";
  const plugin: ESLint.Plugin;
  export default plugin;
}

declare module "eslint-plugin-promise" {
  import type { Linter } from "eslint";
  const plugin: {
    configs: Record<string, Linter.Config>;
  };
  export default plugin;
}
