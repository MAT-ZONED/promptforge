import { z } from "zod";
import { NewSavedPromptSchema, SavedPromptSchema } from "@/lib/saved-prompts";

/** Body of GET /api/account. */
export const AccountStateSchema = z.discriminatedUnion("enabled", [
  z.object({ enabled: z.literal(false) }),
  z.object({
    enabled: z.literal(true),
    emailSignIn: z.boolean(),
    aiAvailable: z.boolean(),
    trialLimit: z.number().int(),
    user: z
      .object({
        email: z.string(),
        /** `null` when the count couldn't be loaded. */
        trialLeft: z.number().int().nullable(),
        wantsMore: z.boolean(),
      })
      .nullable(),
  }),
]);
export type AccountState = z.infer<typeof AccountStateSchema>;

/** Prompts sent to the account in one request. */
export const PROMPT_BATCH_SIZE = 20;

export const AddPromptsSchema = z.object({
  prompts: z.array(NewSavedPromptSchema.extend({ createdAt: z.iso.datetime().optional() })).min(1).max(PROMPT_BATCH_SIZE),
});

export const UpdatePromptSchema = SavedPromptSchema.pick({ title: true, tags: true });

/** Body of every /api/prompts response. */
export const PromptsResponseSchema = z.discriminatedUnion("ok", [
  z.object({ ok: z.literal(true), prompts: z.array(SavedPromptSchema) }),
  z.object({ ok: z.literal(false), message: z.string() }),
]);
export type PromptsResponse = z.infer<typeof PromptsResponseSchema>;
