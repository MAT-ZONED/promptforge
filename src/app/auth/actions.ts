"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { getSupabaseConfig, isEmailSignInEnabled } from "@/lib/supabase/config";
import { createUserClient } from "@/lib/supabase/server";

export type SignInState = { status: "idle" } | { status: "sent"; email: string } | { status: "error"; message: string };

const UNAVAILABLE: SignInState = { status: "error", message: "Sign-in isn't available right now. Please try again later." };

/** Supabase only redirects to addresses on its own allow list, so a forged origin gets nowhere. */
async function callbackUrl(): Promise<string | null> {
  const origin = (await headers()).get("origin");
  return origin ? `${origin}/auth/callback` : null;
}

export async function signInWithGoogle(): Promise<SignInState> {
  const config = getSupabaseConfig();
  const redirectTo = await callbackUrl();
  if (!config || !redirectTo) return UNAVAILABLE;
  const db = await createUserClient(config);
  const { data, error } = await db.auth.signInWithOAuth({ provider: "google", options: { redirectTo } });
  if (error || !data.url) {
    console.error("[auth] google:", error?.message);
    return UNAVAILABLE;
  }
  redirect(data.url);
}

export async function signInWithEmail(_previous: SignInState, form: FormData): Promise<SignInState> {
  const config = getSupabaseConfig();
  const emailRedirectTo = await callbackUrl();
  if (!config || !emailRedirectTo || !isEmailSignInEnabled()) return UNAVAILABLE;
  const email = z.email().safeParse(String(form.get("email") ?? "").trim());
  if (!email.success) return { status: "error", message: "Please enter a valid email address." };

  const db = await createUserClient(config);
  const { error } = await db.auth.signInWithOtp({ email: email.data, options: { emailRedirectTo } });
  if (error) {
    console.error("[auth] email:", error.message);
    return error.status === 429
      ? { status: "error", message: "Too many sign-in emails just now. Please wait a minute and try again." }
      : UNAVAILABLE;
  }
  return { status: "sent", email: email.data };
}

/** Returns whether the visitor is now signed out. */
export async function signOut(): Promise<boolean> {
  const config = getSupabaseConfig();
  if (!config) return true;
  const db = await createUserClient(config);
  const { error } = await db.auth.signOut({ scope: "local" });
  if (error) console.error("[auth] sign out:", error.message);
  return !error;
}
