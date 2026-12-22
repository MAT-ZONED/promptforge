import { z } from "zod";
import { GOALS, LENGTHS, TARGET_AIS, TONES, values } from "./options";

/** Limits shared by the form (character counter) and the API (validation). */
export const LIMITS = {
  promptMaxChars: 4000,
  answerMaxChars: 1000,
  maxFollowUpAnswers: 5,
} as const;

// ---------- Request ----------

export const FollowUpAnswerSchema = z.object({
  question: z.string().trim().min(1).max(500),
  answer: z
    .string()
    .trim()
    .min(1, "Please type an answer or leave the question out.")
    .max(LIMITS.answerMaxChars, `Answers can be up to ${LIMITS.answerMaxChars} characters.`),
});

export const ImproveRequestSchema = z.object({
  prompt: z
    .string({ error: "Please enter a prompt." })
    .trim()
    .min(1, "Please type or paste a prompt first.")
    .max(LIMITS.promptMaxChars, `Your prompt is too long. Please keep it under ${LIMITS.promptMaxChars.toLocaleString("en-US")} characters.`),
  targetAI: z.enum(values(TARGET_AIS), { error: "Please pick one of the listed options." }).optional(),
  goal: z.enum(values(GOALS), { error: "Please pick one of the listed options." }).optional(),
  tone: z.enum(values(TONES), { error: "Please pick one of the listed options." }).optional(),
  length: z.enum(values(LENGTHS), { error: "Please pick one of the listed options." }).optional(),
  /** Set by "Improve again": the version the user is refining. */
  previousImproved: z.string().trim().max(LIMITS.promptMaxChars * 3).optional(),
  followUpAnswers: z.array(FollowUpAnswerSchema).max(LIMITS.maxFollowUpAnswers).optional(),
});

export type ImproveRequest = z.infer<typeof ImproveRequestSchema>;
export type FollowUpAnswer = z.infer<typeof FollowUpAnswerSchema>;

// ---------- Response ----------

const score = z.number().int().min(0).max(10);

export const ImproveResultSchema = z.object({
  improvedPrompt: z.string().trim().min(1),
  changes: z
    .array(z.object({ change: z.string().trim().min(1), why: z.string().trim().min(1) }))
    .min(1)
    .max(8),
  scores: z.object({ original: score, improved: score }),
  followUpQuestions: z.array(z.string().trim().min(1)).max(3),
  /** "ai": rewritten by Claude. "basic": the built-in, rule-based improver (no API key needed). */
  mode: z.enum(["ai", "basic"]).optional(),
});

export type ImproveResult = z.infer<typeof ImproveResultSchema>;

/** Why a visitor got the built-in improver instead of the AI. */
export const ImproveNoticeSchema = z.enum(["sign_in", "trial_used", "daily_limit", "unavailable"]);
export type ImproveNotice = z.infer<typeof ImproveNoticeSchema>;

/** Body of every /api/improve response. */
export const ImproveResponseSchema = z.discriminatedUnion("ok", [
  z.object({ ok: z.literal(true), result: ImproveResultSchema, notice: ImproveNoticeSchema.optional() }),
  z.object({ ok: z.literal(false), error: z.object({ code: z.string(), message: z.string() }) }),
]);

export type ImproveResponse = z.infer<typeof ImproveResponseSchema>;

/** Turn a Zod error into one friendly sentence for the UI. */
export function firstIssueMessage(error: z.ZodError): string {
  const issue = error.issues[0];
  return issue?.message ?? "Something in the request wasn't valid.";
}
