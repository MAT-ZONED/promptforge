import { describe, expect, it } from "vitest";
import { buildUserMessage } from "@/lib/ai/user-message";
import { createRateLimiter } from "@/lib/rate-limit";

describe("createRateLimiter", () => {
  it("allows up to the limit, then blocks with a retry time", () => {
    const limiter = createRateLimiter({ limit: 2, windowMs: 60_000 });
    expect(limiter.check("ip", 0).allowed).toBe(true);
    expect(limiter.check("ip", 1_000).allowed).toBe(true);
    const blocked = limiter.check("ip", 2_000);
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterSeconds).toBe(58);
  });

  it("allows again once the window has passed", () => {
    const limiter = createRateLimiter({ limit: 1, windowMs: 1_000 });
    limiter.check("ip", 0);
    expect(limiter.check("ip", 500).allowed).toBe(false);
    expect(limiter.check("ip", 1_000).allowed).toBe(true);
  });

  it("tracks keys separately", () => {
    const limiter = createRateLimiter({ limit: 1, windowMs: 1_000 });
    expect(limiter.check("a", 0).allowed).toBe(true);
    expect(limiter.check("b", 0).allowed).toBe(true);
  });
});

describe("buildUserMessage", () => {
  it("wraps the prompt and lists unspecified settings", () => {
    const msg = buildUserMessage({ prompt: "write a poem" });
    expect(msg).toContain("<user_prompt>\nwrite a poem\n</user_prompt>");
    expect(msg).toContain("Target AI: not specified");
    expect(msg).not.toContain("<follow_up_answers>");
  });

  it("includes labels, the previous version and follow-up answers", () => {
    const msg = buildUserMessage({
      prompt: "write a poem",
      targetAI: "claude",
      length: "short",
      previousImproved: "You are a poet.",
      followUpAnswers: [{ question: "About what?", answer: "The sea" }],
    });
    expect(msg).toContain("Target AI: Claude");
    expect(msg).toContain("Answer length: Short (a few sentences)");
    expect(msg).toContain("<previous_improved_prompt>\nYou are a poet.\n</previous_improved_prompt>");
    expect(msg).toContain("Q: About what?\nA: The sea");
  });
});
