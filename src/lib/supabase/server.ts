import "server-only";
import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import type { SupabaseConfig } from "./config";

/**
 * Acts as the signed-in visitor: the database's row rules apply. Create one per request.
 * Use it only in route handlers and server actions, which can store refreshed session cookies.
 */
export async function createUserClient(config: SupabaseConfig) {
  const store = await cookies();
  return createServerClient(config.url, config.publishableKey, {
    // The browser never talks to Supabase directly, so page scripts don't need to read the session.
    cookieOptions: { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/" },
    cookies: {
      getAll: () => store.getAll(),
      setAll: (items) => items.forEach(({ name, value, options }) => store.set(name, value, options)),
    },
  });
}

/** Full database access, bypassing row rules. Only for the trial counter; never return its data unfiltered. */
export function createAdminClient(config: SupabaseConfig) {
  return createClient(config.url, config.secretKey, { auth: { persistSession: false, autoRefreshToken: false } });
}
