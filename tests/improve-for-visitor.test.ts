import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { ImproveResult } from "@/lib/schemas";

const mocks = vi.hoisted(() => ({
  getSession: vi.fn(),
  claim: vi.fn(),
  refund: vi.fn(),
  improvePrompt: vi.fn(),
}));
vi.mock("@/lib/account/session", () => ({ getSession: mocks.getSession }));
vi.mock("@/lib/account/trial", () => ({ claimAiPrompt: mocks.claim, refundAiPrompt: mocks.refund }));
vi.mock("@/lib/ai/improve", () => ({
  isAiConfigured: () => Boolean(process.env.ANTHROPIC_API_KEY),
  improvePrompt: mocks.improvePrompt,
}));

import { improveForVisitor } from "@/lib/improve-for-visitor";

const REQ = { prompt: "help me with my resume" };
const result = (mode: "ai" | "basic"): ImproveResult => ({
  improvedPrompt: "x",
  changes: [{ change: "a", why: "b" }],
  scores: { original: 1, improved: 2 },
  followUpQuestions: [],
  mode,
});

beforeEach(() => {
  vi.stubEnv("ANTHROPIC_API_KEY", "test");
  vi.stubEnv("SUPABASE_URL", "https://example.supabase.co");
  vi.stubEnv("SUPABASE_PUBLISHABLE_KEY", "pub");
  vi.stubEnv("SUPABASE_SECRET_KEY", "sec");
  vi.spyOn(console, "error").mockImplementation(() => {});
  mocks.getSession.mockResolvedValue({ user: { id: "u" } });
  mocks.claim.mockResolvedValue("ok");
  mocks.improvePrompt.mockResolvedValue(result("ai"));
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
  Object.values(mocks).forEach((m) => m.mockReset());
});

describe("improveForVisitor", () => {
  it("uses the AI and keeps the claim when it works", async () => {
    expect(await improveForVisitor(REQ)).toEqual({ result: result("ai") });
    expect(mocks.refund).not.toHaveBeenCalled();
  });

  it("gives signed-out visitors the basic improver and never calls the AI", async () => {
    mocks.getSession.mockResolvedValue(null);
    const out = await improveForVisitor(REQ);
    expect(out).toMatchObject({ notice: "sign_in", result: { mode: "basic" } });
    expect(mocks.improvePrompt).not.toHaveBeenCalled();
  });

  it.each(["trial_used", "daily_limit"] as const)("doesn't call the AI on %s", async (claim) => {
    mocks.claim.mockResolvedValue(claim);
    expect(await improveForVisitor(REQ)).toMatchObject({ notice: claim, result: { mode: "basic" } });
    expect(mocks.improvePrompt).not.toHaveBeenCalled();
  });

  it("doesn't call the AI when the count can't be confirmed", async () => {
    mocks.claim.mockRejectedValue(new Error("database down"));
    expect(await improveForVisitor(REQ)).toMatchObject({ notice: "unavailable", result: { mode: "basic" } });
    expect(mocks.improvePrompt).not.toHaveBeenCalled();
  });

  it("refunds when the AI falls back to basic or declines", async () => {
    mocks.improvePrompt.mockResolvedValueOnce(result("basic"));
    expect(await improveForVisitor(REQ)).toMatchObject({ notice: "unavailable" });
    mocks.improvePrompt.mockRejectedValueOnce(new Error("refused"));
    await expect(improveForVisitor(REQ)).rejects.toThrow("refused");
    expect(mocks.refund).toHaveBeenCalledTimes(2);
  });

  it("keeps the AI off while the Supabase settings are incomplete", async () => {
    vi.stubEnv("SUPABASE_SECRET_KEY", "");
    expect((await improveForVisitor(REQ)).result.mode).toBe("basic");
    expect(mocks.improvePrompt).not.toHaveBeenCalled();
  });

  it("shows no notice when the site has no AI key", async () => {
    vi.stubEnv("ANTHROPIC_API_KEY", "");
    const out = await improveForVisitor(REQ);
    expect(out.notice).toBeUndefined();
    expect(mocks.claim).not.toHaveBeenCalled();
  });
});
