import { describe, expect, it } from "vitest";
import { improveBasic, scorePrompt } from "@/lib/basic-improver";
import { ImproveResultSchema } from "@/lib/schemas";

describe("improveBasic", () => {
  it("returns a valid result marked as basic mode", () => {
    const result = improveBasic({ prompt: "write about dogs" });
    expect(ImproveResultSchema.parse(result)).toEqual(result);
    expect(result.mode).toBe("basic");
  });

  it("adds a role, a task section and placeholders for missing context", () => {
    const { improvedPrompt } = improveBasic({ prompt: "write about dogs" });
    expect(improvedPrompt).toMatch(/^You are an experienced writer and editor\./);
    expect(improvedPrompt).toContain("## Task\nWrite about dogs.");
    expect(improvedPrompt).toContain("Audience: [WHO IS THIS FOR?]");
    expect(improvedPrompt).toContain("Purpose: [WHAT IS THIS FOR?]");
  });

  it("keeps the user's own role and uses XML tags for Claude", () => {
    const { improvedPrompt } = improveBasic({ prompt: "Act as a chef and plan a menu", targetAI: "claude" });
    expect(improvedPrompt).not.toMatch(/^You are/);
    expect(improvedPrompt).toContain("<task>\nAct as a chef and plan a menu.\n</task>");
  });

  it("uses the chosen tone and length", () => {
    const { improvedPrompt } = improveBasic({ prompt: "Explain photosynthesis", tone: "playful", length: "short" });
    expect(improvedPrompt).toContain("Tone: playful.");
    expect(improvedPrompt).toContain("Keep it short");
  });

  it("asks at most 3 follow-ups and none for things already given", () => {
    const result = improveBasic({ prompt: "Write a 200-word bullet list for beginners because I need to teach a class" });
    expect(result.followUpQuestions.length).toBeLessThanOrEqual(3);
    expect(result.followUpQuestions.join(" ")).not.toMatch(/Who is this for|How long/);
  });

  it("fills placeholders from answers and keeps answers across rounds", () => {
    const first = improveBasic({ prompt: "write about dogs" });
    const audienceQ = first.followUpQuestions.find((q) => q.startsWith("Who is this for"));
    expect(audienceQ).toBeDefined();

    const second = improveBasic({
      prompt: "write about dogs",
      previousImproved: first.improvedPrompt,
      followUpAnswers: [{ question: audienceQ ?? "", answer: "first-time owners" }],
    });
    expect(second.improvedPrompt).toContain("- Audience: first-time owners");
    expect(second.improvedPrompt).not.toContain("[WHO IS THIS FOR?]");
    expect(second.followUpQuestions.join(" ")).not.toContain("Who is this for");

    const purposeQ = second.followUpQuestions.find((q) => q.startsWith("What will you use"));
    const third = improveBasic({
      prompt: "write about dogs",
      previousImproved: second.improvedPrompt,
      followUpAnswers: [{ question: purposeQ ?? "", answer: "a pet shop blog" }],
    });
    expect(third.improvedPrompt).toContain("- Audience: first-time owners");
    expect(third.improvedPrompt).toContain("- Purpose: a pet shop blog");
  });

  it("adds missing parts to an already structured Builder prompt without repeating it", () => {
    const prompt = "You are a travel agent.\n\nTask:\nPlan a 3-day trip to Rome in a table.";
    const { improvedPrompt } = improveBasic({ prompt });
    expect(improvedPrompt.startsWith(prompt)).toBe(true);
    expect(improvedPrompt).not.toContain("## Task");
    expect(improvedPrompt).toContain("Rules:\n");
  });

  it("scores the improved prompt higher than the original", () => {
    const { scores } = improveBasic({ prompt: "dogs" });
    expect(scores.improved).toBeGreaterThan(scores.original);
    expect(scores.improved).toBeLessThanOrEqual(10);
  });
});

describe("scorePrompt", () => {
  it("rates a vague prompt low and a detailed one high", () => {
    expect(scorePrompt("dogs")).toBeLessThanOrEqual(1);
    expect(
      scorePrompt(
        "You are a dog trainer. Write a friendly 300-word guide for first-time owners on house-training a puppy, as a step-by-step list, because I'm starting a pet blog. Avoid jargon, for example words like 'operant conditioning'.",
      ),
    ).toBeGreaterThanOrEqual(8);
  });
});
