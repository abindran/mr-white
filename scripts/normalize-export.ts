import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  renameSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { dirname, join, relative, sep } from "node:path";

/**
 * Lists every file under a directory as relative POSIX paths.
 * @param dir - Absolute directory path.
 * @returns Sorted relative paths.
 */
export function listRelativeFiles(dir: string): string[] {
  const out: string[] = [];
  const walk = (current: string): void => {
    for (const entry of readdirSync(current)) {
      const full = join(current, entry);
      if (statSync(full).isDirectory()) {
        walk(full);
        continue;
      }
      out.push(relative(dir, full).split(sep).join("/"));
    }
  };
  walk(dir);
  out.sort((a, b) => a.localeCompare(b));
  return out;
}

/**
 * Rewrites Expo asset paths that embed absolute filesystem prefixes.
 * @param relativePath - Path relative to `dist/`.
 * @returns Stable relative path.
 */
export function stabilizeAssetPath(relativePath: string): string {
  const marker = "node_modules/";
  if (!relativePath.startsWith("assets/")) {
    return relativePath;
  }
  const index = relativePath.indexOf(marker);
  if (index === -1) {
    return relativePath;
  }
  return `assets/${relativePath.slice(index)}`;
}

/**
 * Orders web JS bundles so Metro runtime defines `__d` before other chunks.
 * @param file - Relative path under `dist/`.
 * @returns Sort rank, lower first.
 */
function webJsRank(file: string): number {
  const base = file.split("/").pop() ?? file;
  if (base.startsWith("__expo-metro-runtime")) {
    return 0;
  }
  if (base.startsWith("__common")) {
    return 1;
  }
  return 2;
}

/**
 * Sorts web JS paths for deterministic, load-safe script tags.
 * @param files - Relative JS paths under `dist/`.
 * @returns Paths ordered runtime, then common, then the rest.
 */
export function sortWebJsFiles(files: readonly string[]): string[] {
  return [...files].sort((left, right) => {
    const rankDelta = webJsRank(left) - webJsRank(right);
    if (rankDelta !== 0) {
      return rankDelta;
    }
    return left.localeCompare(right);
  });
}

/**
 * Rebuilds HTML script preload and body script tags from the JS bundle set.
 * @param html - HTML document.
 * @param jsFiles - Relative JS paths under `dist/`, sorted.
 * @returns HTML with deterministic script tags.
 */
export function normalizeHtmlScripts(html: string, jsFiles: string[]): string {
  const webJs = sortWebJsFiles(
    jsFiles.filter((file) => file.startsWith("_expo/static/js/web/")),
  );
  const preload = webJs
    .map((file) => `<link rel="preload" href="/${file}" as="script"/>`)
    .join("");
  const scripts = webJs
    .map((file) => `<script defer="" src="/${file}"></script>`)
    .join("");
  const withoutPreload = replaceAllRuns(
    html,
    '<link rel="preload" href="/_expo/static/js/web/',
    '" as="script"/>',
    preload,
  );
  return replaceAllRuns(
    withoutPreload,
    '<script defer="" src="/_expo/static/js/web/',
    '"></script>',
    scripts,
  );
}

function replaceAllRuns(
  input: string,
  start: string,
  end: string,
  replacement: string,
): string {
  let index = 0;
  let output = "";
  let replaced = false;
  while (index < input.length) {
    if (input.startsWith(start, index)) {
      let cursor = index;
      while (input.startsWith(start, cursor)) {
        const endIndex = input.indexOf(end, cursor + start.length);
        if (endIndex === -1) {
          output += input.slice(index);
          return output;
        }
        cursor = endIndex + end.length;
      }
      if (!replaced) {
        output += replacement;
        replaced = true;
      }
      index = cursor;
      continue;
    }
    output += input[index] ?? "";
    index += 1;
  }
  return output;
}

function pruneEmpty(dir: string): void {
  if (!existsSync(dir) || !statSync(dir).isDirectory()) {
    return;
  }
  for (const entry of readdirSync(dir)) {
    pruneEmpty(join(dir, entry));
  }
  if (readdirSync(dir).length === 0) {
    rmSync(dir, { recursive: true, force: true });
  }
}

/**
 * Normalizes a `dist/` tree so absolute paths do not affect bytes.
 * @param distDir - Absolute path to an export directory.
 * @returns void
 */
export function normalizeExport(distDir: string): void {
  const files = listRelativeFiles(distDir);
  const renames: { from: string; to: string }[] = [];
  for (const file of files) {
    const stable = stabilizeAssetPath(file);
    if (stable !== file) {
      renames.push({ from: file, to: stable });
    }
  }
  for (const { from, to } of renames) {
    const source = join(distDir, from);
    const target = join(distDir, to);
    mkdirSync(dirname(target), { recursive: true });
    if (existsSync(target)) {
      rmSync(target, { force: true });
    }
    renameSync(source, target);
  }
  const assetsRoot = join(distDir, "assets");
  if (existsSync(assetsRoot)) {
    pruneEmpty(assetsRoot);
  }
  const jsFiles = listRelativeFiles(distDir).filter((file) =>
    file.endsWith(".js"),
  );
  for (const file of listRelativeFiles(distDir)) {
    if (
      !file.endsWith(".html") &&
      !file.endsWith(".js") &&
      !file.endsWith(".json")
    ) {
      continue;
    }
    const full = join(distDir, file);
    let text = readFileSync(full, "utf8");
    for (const { from, to } of renames) {
      text = text.split(`/${from}`).join(`/${to}`);
      text = text.split(from).join(to);
    }
    if (file.endsWith(".html")) {
      text = normalizeHtmlScripts(text, jsFiles);
    }
    writeFileSync(full, text, "utf8");
  }
}
