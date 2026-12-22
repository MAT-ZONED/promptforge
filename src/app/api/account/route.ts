import { connection } from "next/server";
import { TRIAL_PROMPTS } from "@/config/trial";
import { PRIVATE_HEADERS, getSession } from "@/lib/account/session";
import type { AccountState } from "@/lib/account/schemas";
import { isAiConfigured } from "@/lib/ai/improve";
import { getSupabaseConfig, isEmailSignInEnabled } from "@/lib/supabase/config";

function json(body: AccountState) {
  return Response.json(body, { headers: PRIVATE_HEADERS });
}

export async function GET() {
  await connection(); // never prerender: the answer depends on the visitor and the current settings
  if (!getSupabaseConfig()) return json({ enabled: false });
  const shared = { enabled: true, emailSignIn: isEmailSignInEnabled(), aiAvailable: isAiConfigured(), trialLimit: TRIAL_PROMPTS } as const;

  const session = await getSession();
  if (!session) return json({ ...shared, user: null });

  const [usage, interest] = await Promise.all([
    session.db.from("ai_usage").select("used").maybeSingle<{ used: number }>(),
    session.db.from("upgrade_interest").select("user_id").maybeSingle(),
  ]);
  if (usage.error) console.error("[api/account]", usage.error.message);
  return json({
    ...shared,
    user: {
      email: session.user.email,
      trialLeft: usage.error ? null : Math.max(0, TRIAL_PROMPTS - (usage.data?.used ?? 0)),
      wantsMore: Boolean(interest.data),
    },
  });
}
