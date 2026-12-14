import { describe, expect, it } from "vitest";
import { parseModelOutput } from "@/lib/ai/parse-output";

const valid = {
  improvedPrompt: "You are a helpful editor. Rewrite [your text] to be clearer.",
  changes: [{ change: "Added a role", why: "The AI knows what expertise to use." }],
  scores: { original: 3, improved: 8 },
  followUpQuestions: ["Who is the audience?", "How long should it be?"],
};

describe("parseModelOutput", () => {
  it("accepts valid output", () => {
    const out = parseModelOutput(JSON.stringify(valid));
    expect(out.ok).toBe(true);
    if (out.ok) expect(out.result).toEqual(valid);
  });

  it("fails gracefully on malformed JSON instead of throwing", () => {
    const out = parseModelOutput('{"improvedPrompt": "oops"');
    expect(out).toEqual({ ok: false, reason: expect.stringMatching(/not valid JSON/) });
  });

  it("fails when required fields are missing", () => {
    const withoutChanges: Partial<typeof valid> = { ...valid };
    delete withoutChanges.changes;
    expect(parseModelOutput(JSON.stringify(withoutChanges)).ok).toBe(false);
  });

  it("clamps and rounds out-of-range scores", () => {
    const out = parseModelOutput(JSON.stringify({ ...valid, scores: { original: -2, improved: 11.6 } }));
    expect(out.ok && out.result.scores).toEqual({ original: 0, improved: 10 });
  });

  it("keeps at most 3 follow-up questions and drops blank ones", () => {
    const out = parseModelOutput(JSON.stringify({ ...valid, followUpQuestions: ["a", " ", "b", "c", "d"] }));
    expect(out.ok && out.result.followUpQuestions).toEqual(["a", "b", "c"]);
  });

  it("fails when the improved prompt is empty", () => {
    expect(parseModelOutput(JSON.stringify({ ...valid, improvedPrompt: "  " })).ok).toBe(false);
  });

  it("fails when there are no usable changes", () => {
    expect(parseModelOutput(JSON.stringify({ ...valid, changes: [{ change: "", why: "" }] })).ok).toBe(false);
  });
});
