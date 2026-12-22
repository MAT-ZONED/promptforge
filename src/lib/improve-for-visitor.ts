import "server-only";
import { getSession, type Session } from "@/lib/account/session";
import { claimAiPrompt, refundAiPrompt, type Claim } from "@/lib/account/trial";
import { isAiConfigured, improvePrompt } from "@/lib/ai/improve";
import { improveBasic } from "@/lib/basic-improver";
import type { ImproveNotice, ImproveRequest, ImproveResult } from "@/lib/schemas";
import { getSupabaseConfig, isSupabaseMisconfigured } from "@/lib/supabase/config";

interface Outcome {
  result: ImproveResult;
  notice?: ImproveNotice;
}

/**
 * Decides who gets the AI. With accounts on, only signed-in people with trial prompts left do;
 * everyone else gets the free built-in improver plus a notice saying why.
 */
export async function improveForVisitor(req: ImproveRequest): Promise<Outcome> {
  if (!isAiConfigured()) return { result: improveBasic(req) };
  if (isSupabaseMisconfigured()) {
    console.error("[improve] Supabase settings are incomplete, so the AI stays off. Check SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY and SUPABASE_SECRET_KEY.");
    return { result: improveBasic(req) };
  }
  if (!getSupabaseConfig()) return { result: await improvePrompt(req) };

  let session: Session | null;
  let claim: Claim;
  try {
    session = await getSession();
    if (!session) return { result: improveBasic(req), notice: "sign_in" };
    claim = await claimAiPrompt(session);
  } catch (error) {
    console.error("[improve] accounts unavailable, using the built-in improver:", error);
    return { result: improveBasic(req), notice: "unavailable" };
  }
  if (claim !== "ok") return { result: improveBasic(req), notice: claim };

  try {
    const result = await improvePrompt(req);
    if (result.mode === "ai") return { result };
    await refundAiPrompt(session);
    return { result, notice: "unavailable" };
  } catch (error) {
    await refundAiPrompt(session); // e.g. the AI declined the request: they got nothing for it
    throw error;
  }
}
