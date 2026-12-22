import "server-only";
import { z } from "zod";
import { TRIAL_PROMPTS } from "@/config/trial";
import type { Session } from "./session";

const ClaimSchema = z.enum(["ok", "trial_used", "daily_limit"]);
export type Claim = z.infer<typeof ClaimSchema>;

const DEFAULT_DAILY_LIMIT = 200;

/** Most AI prompts the whole site will pay for per day. An unreadable value falls back to the default, never to "no limit". */
export function getDailyLimit(): number {
  const parsed = z.coerce.number().int().min(0).safeParse(process.env.AI_DAILY_LIMIT || undefined);
  return parsed.success ? parsed.data : DEFAULT_DAILY_LIMIT;
}

/** Takes one AI prompt from the trial. Throws if the database can't confirm it, so the AI is never used uncounted. */
export async function claimAiPrompt({ admin, user }: Session): Promise<Claim> {
  const { data, error } = await admin.rpc("claim_ai_prompt", {
    p_user: user.id,
    p_trial_limit: TRIAL_PROMPTS,
    p_daily_limit: getDailyLimit(),
  });
  if (error) throw new Error(`claim_ai_prompt: ${error.message}`);
  return ClaimSchema.parse(data);
}

export async function refundAiPrompt({ admin, user }: Session): Promise<void> {
  const { error } = await admin.rpc("refund_ai_prompt", { p_user: user.id });
  if (error) console.error("[account] refund failed:", error.message);
}
