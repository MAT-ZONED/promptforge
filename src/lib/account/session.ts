import "server-only";
import { getSupabaseConfig } from "@/lib/supabase/config";
import { createAdminClient, createUserClient } from "@/lib/supabase/server";

/** Sent with every response that depends on who is signed in, so no cache can share it between people. */
export const PRIVATE_HEADERS = { "Cache-Control": "private, no-store" } as const;

/** The signed-in visitor plus database clients, or `null` when signed out or accounts are off. */
export async function getSession() {
  const config = getSupabaseConfig();
  if (!config) return null;
  const db = await createUserClient(config);
  const { data, error } = await db.auth.getClaims();
  if (error) console.warn("[account] session check failed:", error.message);
  if (!data) return null;
  return { user: { id: data.claims.sub, email: data.claims.email ?? "" }, db, admin: createAdminClient(config) };
}

export type Session = NonNullable<Awaited<ReturnType<typeof getSession>>>;
