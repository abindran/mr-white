import { validateSetup } from "../engine/validation.ts";
import { REMEMBERED_GROUP_KEY } from "./keys.ts";
import {
  rememberedGroupDocumentSchema,
  type RememberedGroupDocument,
} from "./schema.ts";
import { readRaw, writeRaw } from "./storage.ts";

/** Roster and role split persisted after a successful Start session. */
export type RememberedGroup = {
  names: string[];
  civilians: number;
  undercovers: number;
  mrWhites: number;
};

/**
 * Reads the remembered group, or null when absent or corrupt.
 * @returns Remembered roster and split, or null.
 */
export async function readRememberedGroup(): Promise<RememberedGroup | null> {
  try {
    const raw = await readRaw(REMEMBERED_GROUP_KEY);
    if (raw === null) {
      return null;
    }
    const parsed: unknown = JSON.parse(raw);
    const result = rememberedGroupDocumentSchema.safeParse(parsed);
    if (!result.success) {
      return null;
    }
    const group: RememberedGroup = {
      names: result.data.names,
      civilians: result.data.civilians,
      undercovers: result.data.undercovers,
      mrWhites: result.data.mrWhites,
    };
    if (
      validateSetup({
        playerCount: group.names.length,
        names: group.names,
        civilians: group.civilians,
        undercovers: group.undercovers,
        mrWhites: group.mrWhites,
        seed: 1,
      }) !== null
    ) {
      return null;
    }
    return group;
  } catch {
    return null;
  }
}

/**
 * Writes the remembered group without a seed.
 * @param group - Roster and role split.
 * @returns Void when the write succeeds.
 */
export async function writeRememberedGroup(
  group: RememberedGroup,
): Promise<void> {
  const document: RememberedGroupDocument = {
    version: 1,
    names: group.names.map((name) => name.trim()),
    civilians: group.civilians,
    undercovers: group.undercovers,
    mrWhites: group.mrWhites,
  };
  await writeRaw(REMEMBERED_GROUP_KEY, JSON.stringify(document));
}
