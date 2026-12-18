import { z } from "zod";

const openStepSchema = z
  .object({
    name: z.literal("open"),
    data: z
      .object({
        path: z.string(),
      })
      .strict(),
  })
  .strict();

const headingCheckSchema = z
  .object({
    name: z.literal("heading"),
    expected: z
      .object({
        name: z.string(),
      })
      .strict(),
  })
  .strict();

const titleCheckSchema = z
  .object({
    name: z.literal("title"),
    expected: z
      .object({
        text: z.string(),
      })
      .strict(),
  })
  .strict();

const metaCheckSchema = z
  .object({
    name: z.literal("meta"),
    expected: z
      .object({
        name: z.string(),
        content: z.string(),
      })
      .strict(),
  })
  .strict();

const canonicalCheckSchema = z
  .object({
    name: z.literal("canonical"),
    expected: z
      .object({
        href: z.string(),
      })
      .strict(),
  })
  .strict();

const openGraphCheckSchema = z
  .object({
    name: z.literal("openGraph"),
    expected: z
      .object({
        title: z.string(),
        description: z.string(),
        type: z.string(),
        url: z.string(),
      })
      .strict(),
  })
  .strict();

const jsonLdCheckSchema = z
  .object({
    name: z.literal("jsonLd"),
    expected: z
      .object({
        context: z.string(),
        type: z.string(),
      })
      .strict(),
  })
  .strict();

const sitemapCheckSchema = z
  .object({
    name: z.literal("sitemap"),
    expected: z
      .object({
        urls: z.array(z.string()),
      })
      .strict(),
  })
  .strict();

const robotsCheckSchema = z
  .object({
    name: z.literal("robots"),
    expected: z
      .object({
        sitemap: z.string(),
      })
      .strict(),
  })
  .strict();

const stepSchema = z.discriminatedUnion("name", [openStepSchema]);

const checkSchema = z.discriminatedUnion("name", [
  headingCheckSchema,
  titleCheckSchema,
  metaCheckSchema,
  canonicalCheckSchema,
  openGraphCheckSchema,
  jsonLdCheckSchema,
  sitemapCheckSchema,
  robotsCheckSchema,
]);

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

const FORBIDDEN_KEYS = new Set(["selector", "code", "hook", "script", "eval"]);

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
