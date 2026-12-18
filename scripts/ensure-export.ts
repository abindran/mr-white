import { existsSync } from "node:fs";
import { join } from "node:path";

const ROOT = process.cwd();

function main(): void {
  const index = join(ROOT, "dist/index.html");
  if (!existsSync(index)) {
    process.stderr.write("missing export: dist/index.html\n");
    process.exit(1);
  }
}

main();
