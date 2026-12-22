import { z } from "zod";

/**
 * Saved prompts ("My Prompts"). Pure data helpers only: no browser APIs here,
 * so they're easy to test and could back a server database later.
 * The browser storage layer lives in components/history/prompt-store.ts.
 */

export const TAG_LIMITS = { maxTags: 10, maxTagChars: 30 } as const;
export const TITLE_MAX_CHARS = 100;

export const SavedPromptSchema = z.object({
  id: z.string().min(1),
  title: z.string().trim().min(1).max(TITLE_MAX_CHARS),
  prompt: z.string().min(1),
  tags: z.array(z.string()).max(TAG_LIMITS.maxTags),
  createdAt: z.iso.datetime(),
  source: z.enum(["improver", "builder"]),
});

export type SavedPrompt = z.infer<typeof SavedPromptSchema>;

/** Longest prompt an account can store; matches the check in supabase/schema.sql. */
const ACCOUNT_PROMPT_MAX_CHARS = 40_000;

export const NewSavedPromptSchema = SavedPromptSchema.pick({ title: true, tags: true, source: true }).extend({
  prompt: z.string().min(1).max(ACCOUNT_PROMPT_MAX_CHARS, "That prompt is too long to save."),
});
export type NewSavedPrompt = z.infer<typeof NewSavedPromptSchema>;

/**
 * Parse stored JSON. Bad JSON gives an empty list; individual entries that don't
 * match the schema are dropped, so one corrupt item never loses the rest.
 */
export function parseSavedPrompts(raw: string | null): SavedPrompt[] {
  if (!raw) return [];
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return [];
  }
  if (!Array.isArray(data)) return [];
  return data.flatMap((item) => {
    const parsed = SavedPromptSchema.safeParse(item);
    return parsed.success ? [parsed.data] : [];
  });
}

/** "Email, work , email" → ["Email", "work"]. Trims, de-duplicates (ignoring case) and caps length. */
export function parseTags(input: string): string[] {
  const seen = new Set<string>();
  const tags: string[] = [];
  for (const piece of input.split(",")) {
    const tag = piece.trim().slice(0, TAG_LIMITS.maxTagChars);
    const key = tag.toLowerCase();
    if (!tag || seen.has(key)) continue;
    seen.add(key);
    tags.push(tag);
    if (tags.length === TAG_LIMITS.maxTags) break;
  }
  return tags;
}

/** A short default title from the first words of a prompt. */
export function suggestTitle(text: string, maxWords = 7): string {
  const words = text
    .replace(/[[\]]/g, "")
    .replace(/[#*_<>]/g, " ")
    .split(/\s+/)
    .filter(Boolean);
  if (words.length === 0) return "Untitled prompt";
  const joined = words.slice(0, maxWords).join(" ");
  const base = joined.length > 60 ? joined.slice(0, 60).trimEnd() : joined;
  return words.length > maxWords || joined.length > 60 ? `${base}…` : base;
}

export function createSavedPrompt(input: NewSavedPrompt, now: Date, id: string): SavedPrompt {
  return SavedPromptSchema.parse({
    id,
    title: input.title.trim().slice(0, TITLE_MAX_CHARS) || "Untitled prompt",
    prompt: input.prompt,
    tags: input.tags.slice(0, TAG_LIMITS.maxTags),
    createdAt: now.toISOString(),
    source: input.source,
  });
}

/** Newest first. */
export function sortNewestFirst(prompts: readonly SavedPrompt[]): SavedPrompt[] {
  return [...prompts].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

/** All distinct tags, alphabetically, for the filter row. */
export function collectTags(prompts: readonly SavedPrompt[]): string[] {
  const byKey = new Map<string, string>();
  for (const p of prompts) for (const t of p.tags) if (!byKey.has(t.toLowerCase())) byKey.set(t.toLowerCase(), t);
  return [...byKey.values()].sort((a, b) => a.localeCompare(b));
}
