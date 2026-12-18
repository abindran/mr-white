import { readdirSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";

/**
 * Returns whether a path relative to `src/app` is a route file path.
 * @param relativePath - Path with `/` separators and no `.tsx` suffix.
 * @returns True when every segment is a route segment.
 */
export function isRouteRelativePath(relativePath: string): boolean {
  const segments = relativePath.split("/");
  return segments.every(
    (segment) => !segment.startsWith("_") && !segment.startsWith("+"),
  );
}

/**
 * Computes the public route path from a route-file relative path.
 * @param relativePath - Path relative to `src/app` without `.tsx`.
 * @returns The route path beginning with `/`.
 */
export function routePathFromRelative(relativePath: string): string {
  const withoutGroups = relativePath
    .split("/")
    .filter((segment) => !(segment.startsWith("(") && segment.endsWith(")")))
    .join("/");
  let withoutIndex = withoutGroups;
  if (withoutIndex === "index") {
    withoutIndex = "";
  } else if (withoutIndex.endsWith("/index")) {
    withoutIndex = withoutIndex.slice(0, -"/index".length);
  }
  if (withoutIndex === "") {
    return "/";
  }
  return `/${withoutIndex}`;
}

/**
 * Lists every route file under an app directory as relative paths.
 * @param appDir - Absolute path to `src/app`.
 * @returns Relative paths without the `.tsx` extension, sorted.
 */
export function listRouteRelativePaths(appDir: string): string[] {
  const results: string[] = [];

  const walk = (dir: string): void => {
    for (const entry of readdirSync(dir)) {
      const full = join(dir, entry);
      const st = statSync(full);
      if (st.isDirectory()) {
        walk(full);
        continue;
      }
      if (!entry.endsWith(".tsx")) {
        continue;
      }
      const rel = relative(appDir, full)
        .split(sep)
        .join("/")
        .replace(/\.tsx$/u, "");
      if (isRouteRelativePath(rel)) {
        results.push(rel);
      }
    }
  };

  walk(appDir);
  results.sort((a, b) => a.localeCompare(b));
  return results;
}

/**
 * Computes the route list from `src/app`.
 * @param appDir - Absolute path to `src/app`.
 * @returns Route paths in ascending route-path order.
 */
export function computeRouteList(appDir: string): string[] {
  return listRouteRelativePaths(appDir)
    .map((rel) => routePathFromRelative(rel))
    .sort((a, b) => a.localeCompare(b));
}
