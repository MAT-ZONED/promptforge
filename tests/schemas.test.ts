import { describe, expect, it } from "vitest";
import { ImproveRequestSchema, LIMITS, firstIssueMessage } from "@/lib/schemas";

describe("ImproveRequestSchema", () => {
  it("accepts a minimal request and trims the prompt", () => {
    const parsed = ImproveRequestSchema.parse({ prompt: "  write a poem  " });
    expect(parsed.prompt).toBe("write a poem");
  });

  it("accepts all optional settings", () => {
    const result = ImproveRequestSchema.safeParse({
      prompt: "help with my resume",
      targetAI: "claude",
      goal: "business",
      tone: "professional",
      length: "short",
      previousImproved: "You are a career coach…",
      followUpAnswers: [{ question: "What role?", answer: "Junior designer" }],
    });
    expect(result.success).toBe(true);
  });

  it("rejects an empty or whitespace-only prompt with a friendly message", () => {
    const result = ImproveRequestSchema.safeParse({ prompt: "   " });
    expect(result.success).toBe(false);
    if (!result.success) expect(firstIssueMessage(result.error)).toMatch(/type or paste a prompt/i);
  });

  it("rejects prompts over the character limit", () => {
    const result = ImproveRequestSchema.safeParse({ prompt: "a".repeat(LIMITS.promptMaxChars + 1) });
    expect(result.success).toBe(false);
    if (!result.success) expect(firstIssueMessage(result.error)).toMatch(/too long/i);
  });

  it("accepts a prompt exactly at the limit", () => {
    expect(ImproveRequestSchema.safeParse({ prompt: "a".repeat(LIMITS.promptMaxChars) }).success).toBe(true);
  });

  it("rejects unknown option values", () => {
    expect(ImproveRequestSchema.safeParse({ prompt: "hi", targetAI: "skynet" }).success).toBe(false);
    expect(ImproveRequestSchema.safeParse({ prompt: "hi", tone: "angry" }).success).toBe(false);
  });

  it("rejects too many follow-up answers and blank answers", () => {
    const many = Array.from({ length: LIMITS.maxFollowUpAnswers + 1 }, (_, i) => ({ question: `Q${i}`, answer: "A" }));
    expect(ImproveRequestSchema.safeParse({ prompt: "hi", followUpAnswers: many }).success).toBe(false);
    expect(ImproveRequestSchema.safeParse({ prompt: "hi", followUpAnswers: [{ question: "Q", answer: "  " }] }).success).toBe(false);
  });

  it("rejects a non-string prompt", () => {
    expect(ImproveRequestSchema.safeParse({ prompt: 42 }).success).toBe(false);
    expect(ImproveRequestSchema.safeParse({}).success).toBe(false);
  });
});
