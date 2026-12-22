import "server-only";
import { z } from "zod";
import type { SavedPrompt } from "@/lib/saved-prompts";
import type { PromptsResponse } from "./schemas";
import { PRIVATE_HEADERS } from "./session";

export const PROMPT_COLUMNS = "id, title, prompt, tags, source, created_at";

const RowSchema = z.object({
  id: z.string(),
  title: z.string(),
  prompt: z.string(),
  tags: z.array(z.string()),
  source: z.enum(["improver", "builder"]),
  created_at: z.string(),
});

export function rowsToPrompts(rows: unknown): SavedPrompt[] {
  return z.array(RowSchema).parse(rows).map(({ created_at, ...p }) => ({ ...p, createdAt: new Date(created_at).toISOString() }));
}

export function promptsJson(prompts: SavedPrompt[]) {
  return Response.json({ ok: true, prompts } satisfies PromptsResponse, { headers: PRIVATE_HEADERS });
}

export function promptsFail(message: string, status: number) {
  return Response.json({ ok: false, message } satisfies PromptsResponse, { status, headers: PRIVATE_HEADERS });
}

export const SIGNED_OUT = "You've been signed out. Please sign in again.";
