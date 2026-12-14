import { describe, expect, it } from "vitest";
import {
  TAG_LIMITS,
  collectTags,
  createSavedPrompt,
  parseSavedPrompts,
  parseTags,
  sortNewestFirst,
  suggestTitle,
  type SavedPrompt,
} from "@/lib/saved-prompts";

const make = (overrides: Partial<SavedPrompt> = {}): SavedPrompt => ({
  id: "1",
  title: "Email",
  prompt: "Write an email",
  tags: [],
  createdAt: "2026-01-01T10:00:00.000Z",
  source: "improver",
  ...overrides,
});

describe("parseSavedPrompts", () => {
  it("returns [] for missing, malformed or non-array data", () => {
    expect(parseSavedPrompts(null)).toEqual([]);
    expect(parseSavedPrompts("{not json")).toEqual([]);
    expect(parseSavedPrompts('{"a":1}')).toEqual([]);
  });

  it("keeps valid entries and drops corrupt ones", () => {
    const raw = JSON.stringify([make(), { id: "2", title: "" }, make({ id: "3", source: "elsewhere" as SavedPrompt["source"] })]);
    expect(parseSavedPrompts(raw).map((p) => p.id)).toEqual(["1"]);
  });
});

describe("parseTags", () => {
  it("trims, drops blanks and de-duplicates ignoring case", () => {
    expect(parseTags(" Email, work ,, email , WORK")).toEqual(["Email", "work"]);
  });

  it("caps the number and length of tags", () => {
    const many = Array.from({ length: 20 }, (_, i) => `t${i}`).join(",");
    expect(parseTags(many)).toHaveLength(TAG_LIMITS.maxTags);
    expect(parseTags("x".repeat(50))[0]).toHaveLength(TAG_LIMITS.maxTagChars);
  });
});

describe("suggestTitle", () => {
  it("uses the first words and adds an ellipsis when shortened", () => {
    expect(suggestTitle("help me with my resume")).toBe("help me with my resume");
    expect(suggestTitle("one two three four five six seven eight")).toBe("one two three four five six seven…");
  });

  it("strips placeholder brackets and markup, and handles empty text", () => {
    expect(suggestTitle("## Write about [TOPIC]")).toBe("Write about TOPIC");
    expect(suggestTitle("   ")).toBe("Untitled prompt");
  });
});

describe("createSavedPrompt", () => {
  it("builds a valid entry with an ISO date", () => {
    const p = createSavedPrompt({ title: "  My title ", prompt: "Do X", tags: ["a"], source: "builder" }, new Date("2026-02-03T04:05:06Z"), "abc");
    expect(p).toEqual({ id: "abc", title: "My title", prompt: "Do X", tags: ["a"], createdAt: "2026-02-03T04:05:06.000Z", source: "builder" });
  });

  it("falls back to a default title", () => {
    expect(createSavedPrompt({ title: " ", prompt: "Do X", tags: [], source: "improver" }, new Date(), "id").title).toBe("Untitled prompt");
  });
});

describe("sortNewestFirst and collectTags", () => {
  it("sorts by date descending without mutating the input", () => {
    const list = [make({ id: "old" }), make({ id: "new", createdAt: "2026-06-01T00:00:00.000Z" })];
    expect(sortNewestFirst(list).map((p) => p.id)).toEqual(["new", "old"]);
    expect(list[0]?.id).toBe("old");
  });

  it("collects distinct tags alphabetically", () => {
    expect(collectTags([make({ tags: ["work", "Email"] }), make({ tags: ["email", "Alpha"] })])).toEqual(["Alpha", "Email", "work"]);
  });
});
