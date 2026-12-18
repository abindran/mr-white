import { z } from "zod";

const stringMap = z.record(z.string(), z.string());

const stepSchema = z
  .object({
    name: z.string().min(1),
    data: stringMap.optional(),
    expected: stringMap.optional(),
  })
  .strict();

const checkExpected = z.union([
  stringMap,
  z
    .object({
      urls: z.array(z.string()),
    })
    .strict(),
  z
    .object({
      name: z.string(),
      content: z.string(),
    })
    .strict(),
  z
    .object({
      title: z.string(),
      description: z.string(),
      type: z.string(),
      url: z.string(),
    })
    .strict(),
  z
    .object({
      context: z.string(),
      type: z.string(),
    })
    .strict(),
  z
    .object({
      href: z.string(),
    })
    .strict(),
  z
    .object({
      text: z.string(),
    })
    .strict(),
  z
    .object({
      name: z.string(),
    })
    .strict(),
  z
    .object({
      sitemap: z.string(),
    })
    .strict(),
]);

const checkSchema = z
  .object({
    name: z.string().min(1),
    data: stringMap.optional(),
    expected: checkExpected.optional(),
  })
  .strict();

/** Zod schema for a YAML automation case. */
export const caseSchema = z
  .object({
    id: z.string().regex(/^REQ-[A-Z]+-[0-9]{3}$/u),
    name: z.string().min(1),
    page: z.string().min(1),
    extends: z.string().min(1).optional(),
    steps: z.array(stepSchema),
    checks: z.array(checkSchema),
    tags: z.array(z.string()).optional(),
  })
  .strict();

/** Parsed automation case type. */
export type Case = z.infer<typeof caseSchema>;

const FORBIDDEN_KEYS = new Set([
  "selector",
  "code",
  "hook",
  "script",
  "eval",
]);

/**
 * Walks a value and returns a forbidden key if present.
 * @param value - Arbitrary YAML value.
 * @returns The forbidden key, or null.
 */
export function findForbiddenKey(value: unknown): string | null {
  if (Array.isArray(value)) {
    for (const item of value) {
      const found = findForbiddenKey(item);
      if (found !== null) {
        return found;
      }
    }
    return null;
  }
  if (value !== null && typeof value === "object") {
    for (const [key, child] of Object.entries(value)) {
      if (FORBIDDEN_KEYS.has(key)) {
        return key;
      }
      const found = findForbiddenKey(child);
      if (found !== null) {
        return found;
      }
    }
  }
  return null;
}
