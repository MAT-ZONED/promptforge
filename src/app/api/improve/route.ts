import { PRIVATE_HEADERS } from "@/lib/account/session";
import { ImproveError } from "@/lib/ai/improve";
import { improveForVisitor } from "@/lib/improve-for-visitor";
import { createRateLimiter } from "@/lib/rate-limit";
import { ImproveRequestSchema, firstIssueMessage, type ImproveResponse } from "@/lib/schemas";

const limiter = createRateLimiter({ limit: 10, windowMs: 60_000 });

/** Roughly 3x the max prompt size, to allow for previous versions and follow-up answers. */
const MAX_BODY_CHARS = 32_000;

function json(body: ImproveResponse, status: number, headers?: HeadersInit) {
  return Response.json(body, { status, headers });
}

function fail(code: string, message: string, status: number, headers?: HeadersInit) {
  return json({ ok: false, error: { code, message } }, status, headers);
}

function clientKey(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwarded || request.headers.get("x-real-ip") || "anonymous";
}

export async function POST(request: Request) {
  const rate = limiter.check(clientKey(request));
  if (!rate.allowed) {
    return fail(
      "rate_limited",
      `You're going a bit fast. Please wait ${rate.retryAfterSeconds} seconds and try again.`,
      429,
      { "Retry-After": String(rate.retryAfterSeconds) },
    );
  }

  const raw = await request.text();
  if (raw.length > MAX_BODY_CHARS) {
    return fail("too_large", "That's too much text. Please shorten your prompt and try again.", 413);
  }

  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return fail("invalid_json", "The request couldn't be read. Please try again.", 400);
  }

  const parsed = ImproveRequestSchema.safeParse(body);
  if (!parsed.success) {
    return fail("invalid_request", firstIssueMessage(parsed.error), 400);
  }

  try {
    const { result, notice } = await improveForVisitor(parsed.data);
    return json({ ok: true, result, notice }, 200, PRIVATE_HEADERS);
  } catch (error) {
    if (error instanceof ImproveError) {
      return fail(error.code, error.message, error.status);
    }
    console.error("[api/improve] unexpected error:", error);
    return fail("internal", "Something went wrong on our side. Please try again.", 500);
  }
}
