import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import type { ImproveRequest, ImproveResult } from "@/lib/schemas";
import { getAiConfig, supportsServerFallback } from "./config";
import { ModelOutputSchema, parseModelOutput } from "./parse-output";
import { IMPROVER_SYSTEM_PROMPT } from "./system-prompt";
import { buildUserMessage } from "./user-message";

export type ImproveErrorCode = "not_configured" | "refused" | "busy" | "bad_output" | "upstream";

/** An error that is safe to show to the user, with the HTTP status the route should use. */
export class ImproveError extends Error {
  constructor(
    public readonly code: ImproveErrorCode,
    public readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = "ImproveError";
  }
}

const MAX_ATTEMPTS = 2; // one try plus one retry if the output is malformed

let client: Anthropic | null = null;

function getClient(apiKey: string): Anthropic {
  client ??= new Anthropic({ apiKey, timeout: 60_000 });
  return client;
}

export async function improvePrompt(req: ImproveRequest): Promise<ImproveResult> {
  const config = getAiConfig();
  if (!config.ANTHROPIC_API_KEY) {
    throw new ImproveError("not_configured", 500, "The server isn't set up yet: ANTHROPIC_API_KEY is missing.");
  }
  const anthropic = getClient(config.ANTHROPIC_API_KEY);
  const fallback = supportsServerFallback(config.ANTHROPIC_MODEL);
  const userMessage = buildUserMessage(req);

  let lastReason = "";
  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    let response: Anthropic.Beta.BetaMessage;
    try {
      response = await anthropic.beta.messages.create({
        model: config.ANTHROPIC_MODEL,
        max_tokens: 8000,
        system: IMPROVER_SYSTEM_PROMPT,
        messages: [{ role: "user", content: userMessage }],
        output_config: { effort: config.ANTHROPIC_EFFORT, format: betaZodOutputFormat(ModelOutputSchema) },
        ...(fallback ? { betas: ["server-side-fallback-2026-07-01"], fallbacks: "default" as const } : {}),
      });
    } catch (error) {
      throw toImproveError(error);
    }

    if (response.stop_reason === "refusal") {
      throw new ImproveError("refused", 422, "Sorry, this request can't be improved here. Try rephrasing it.");
    }

    const text = response.content
      .flatMap((block) => (block.type === "text" ? [block.text] : []))
      .join("");
    const parsed = parseModelOutput(text);
    if (parsed.ok) return parsed.result;

    lastReason = response.stop_reason === "max_tokens" ? "Output was cut off at max_tokens." : parsed.reason;
    console.warn(`[improve] attempt ${attempt} unusable: ${lastReason}`);
  }

  console.error(`[improve] giving up after ${MAX_ATTEMPTS} attempts: ${lastReason}`);
  throw new ImproveError("bad_output", 502, "The AI gave an answer we couldn't read. Please try again.");
}

function toImproveError(error: unknown): ImproveError {
  // Most specific first. The SDK already retries 429/5xx/connection errors twice before we get here.
  if (error instanceof Anthropic.AuthenticationError || error instanceof Anthropic.PermissionDeniedError) {
    console.error("[improve] API key rejected:", error.message);
    return new ImproveError("not_configured", 500, "The server's AI key isn't working. Please let the site owner know.");
  }
  if (error instanceof Anthropic.RateLimitError) {
    return new ImproveError("busy", 503, "The AI is busy right now. Please try again in a minute.");
  }
  if (error instanceof Anthropic.APIConnectionError) {
    console.error("[improve] connection error:", error.message);
    return new ImproveError("busy", 503, "We couldn't reach the AI. Please try again in a moment.");
  }
  if (error instanceof Anthropic.APIError) {
    console.error(`[improve] API error ${error.status}:`, error.message);
    const busy = error.status !== undefined && error.status >= 500;
    return busy
      ? new ImproveError("busy", 503, "The AI is busy right now. Please try again in a minute.")
      : new ImproveError("upstream", 502, "Something went wrong talking to the AI. Please try again.");
  }
  console.error("[improve] unexpected error:", error);
  return new ImproveError("upstream", 502, "Something went wrong. Please try again.");
}
