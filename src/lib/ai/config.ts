import "server-only";
import { z } from "zod";

const EnvSchema = z.object({
  ANTHROPIC_API_KEY: z.string().trim().min(1).optional(),
  ANTHROPIC_MODEL: z.string().trim().min(1).default("claude-haiku-5-5"),
  ANTHROPIC_EFFORT: z.enum(["low", "medium", "high", "xhigh", "max"]).default("low"),
});

export type AiConfig = z.infer<typeof EnvSchema>;

/** Server-only settings. Read per call so a changed .env.local is picked up after a restart without stale module state. */
export function getAiConfig(): AiConfig {
  const parsed = EnvSchema.safeParse({
    ANTHROPIC_API_KEY: process.env.ANTHROPIC_API_KEY || undefined,
    ANTHROPIC_MODEL: process.env.ANTHROPIC_MODEL || undefined,
    ANTHROPIC_EFFORT: process.env.ANTHROPIC_EFFORT || undefined,
  });
  if (!parsed.success) {
    throw new Error(`Invalid AI configuration: ${parsed.error.issues.map((i) => i.path.join(".")).join(", ")}`);
  }
  return parsed.data;
}

/**
 * Models that accept the API's server-side refusal fallback. When the main model declines,
 * the API re-runs the request on a suitable model in the same call.
 */
export function supportsServerFallback(model: string): boolean {
  return /^claude-(fable-5|opus-5|sonnet-5-5)/.test(model);
}
