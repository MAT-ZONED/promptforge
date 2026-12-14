import { z } from "zod";
import { ImproveResultSchema, type ImproveResult } from "@/lib/schemas";

/**
 * The shape we ask the model for. It is looser than ImproveResultSchema on purpose:
 * structured outputs don't enforce numeric ranges or list sizes, so we normalise those
 * ourselves in `parseModelOutput` instead of rejecting a nearly-right answer.
 */
export const ModelOutputSchema = z.object({
  improvedPrompt: z.string(),
  changes: z.array(z.object({ change: z.string(), why: z.string() })),
  scores: z.object({ original: z.number(), improved: z.number() }),
  followUpQuestions: z.array(z.string()),
});

const clampScore = (n: number) => Math.min(10, Math.max(0, Math.round(n)));

export type ParseOutcome = { ok: true; result: ImproveResult } | { ok: false; reason: string };

/** Safely turn the model's raw text into a validated result. Never throws. */
export function parseModelOutput(text: string): ParseOutcome {
  let json: unknown;
  try {
    json = JSON.parse(text);
  } catch {
    return { ok: false, reason: "Model output was not valid JSON." };
  }

  const loose = ModelOutputSchema.safeParse(json);
  if (!loose.success) {
    return { ok: false, reason: `Model output had the wrong shape: ${loose.error.issues[0]?.message ?? "unknown"}` };
  }

  const out = loose.data;
  const normalised = {
    improvedPrompt: out.improvedPrompt,
    changes: out.changes.filter((c) => c.change.trim() && c.why.trim()).slice(0, 8),
    scores: { original: clampScore(out.scores.original), improved: clampScore(out.scores.improved) },
    followUpQuestions: out.followUpQuestions.filter((q) => q.trim()).slice(0, 3),
  };

  const strict = ImproveResultSchema.safeParse(normalised);
  if (!strict.success) {
    return { ok: false, reason: `Model output failed validation: ${strict.error.issues[0]?.message ?? "unknown"}` };
  }
  return { ok: true, result: strict.data };
}
