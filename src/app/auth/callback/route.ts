import { NextResponse, type NextRequest } from "next/server";
import { PRIVATE_HEADERS } from "@/lib/account/session";
import { getSupabaseConfig } from "@/lib/supabase/config";
import { createUserClient } from "@/lib/supabase/server";

/** Google and email links land here with a one-time code, which becomes a signed-in session. */
export async function GET(request: NextRequest) {
  const go = (path: string) => NextResponse.redirect(new URL(path, request.nextUrl.origin), { headers: PRIVATE_HEADERS });
  const config = getSupabaseConfig();
  const code = request.nextUrl.searchParams.get("code");
  if (!config || !code) return go("/sign-in?error=1");

  const db = await createUserClient(config);
  const { error } = await db.auth.exchangeCodeForSession(code);
  if (error) {
    console.error("[auth] callback:", error.message);
    return go("/sign-in?error=1");
  }
  return go("/");
}
