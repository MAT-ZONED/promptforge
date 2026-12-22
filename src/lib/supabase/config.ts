import "server-only";
import { z } from "zod";

const EnvSchema = z.object({
  url: z.url(),
  publishableKey: z.string().min(1),
  secretKey: z.string().min(1),
});

export type SupabaseConfig = z.infer<typeof EnvSchema>;

/** Accounts are on only when all three settings are present; `null` means the site runs without accounts. */
export function getSupabaseConfig(): SupabaseConfig | null {
  const parsed = EnvSchema.safeParse({
    url: process.env.SUPABASE_URL?.trim(),
    publishableKey: process.env.SUPABASE_PUBLISHABLE_KEY?.trim(),
    secretKey: process.env.SUPABASE_SECRET_KEY?.trim(),
  });
  return parsed.success ? parsed.data : null;
}

/** True when someone started setting up accounts but a value is missing or wrong. */
export function isSupabaseMisconfigured(): boolean {
  const any = process.env.SUPABASE_URL || process.env.SUPABASE_PUBLISHABLE_KEY || process.env.SUPABASE_SECRET_KEY;
  return Boolean(any) && getSupabaseConfig() === null;
}

/** Email sign-in needs an email service connected in Supabase first, so it is off by default. */
export function isEmailSignInEnabled(): boolean {
  return process.env.EMAIL_SIGN_IN === "on";
}
