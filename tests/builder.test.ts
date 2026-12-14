import { describe, expect, it } from "vitest";
import { BUILDER_FIELDS, BUILDER_STEPS, EMPTY_FIELDS, assemblePrompt } from "@/lib/builder";

describe("assemblePrompt", () => {
  it("returns an empty string when nothing is filled in", () => {
    expect(assemblePrompt(EMPTY_FIELDS)).toBe("");
    expect(assemblePrompt({ task: "   ", role: "\n" })).toBe("");
  });

  it("turns a bare role into an opening sentence", () => {
    expect(assemblePrompt({ role: "a friendly maths tutor" })).toBe("You are a friendly maths tutor.");
  });

  it("keeps roles that already start with 'You are' or 'Act as', capitalised", () => {
    expect(assemblePrompt({ role: "you are a chef!" })).toBe("You are a chef!");
    expect(assemblePrompt({ role: "Act as a travel agent" })).toBe("Act as a travel agent.");
  });

  it("assembles every section in wizard order with labels", () => {
    const prompt = assemblePrompt({
      role: "a career coach",
      task: "Rewrite my summary.",
      context: "I'm a teacher moving into UX.",
      format: "3 versions, numbered.",
      constraints: "No buzzwords.",
      examples: "Designer who simplifies.",
    });
    expect(prompt).toBe(
      [
        "You are a career coach.",
        "Task:\nRewrite my summary.",
        "Context:\nI'm a teacher moving into UX.",
        "Format:\n3 versions, numbered.",
        "Constraints:\nNo buzzwords.",
        "Examples:\nDesigner who simplifies.",
      ].join("\n\n"),
    );
  });

  it("skips empty sections and trims whitespace", () => {
    expect(assemblePrompt({ task: "  Explain tides  ", format: "", constraints: " Short " })).toBe(
      "Task:\nExplain tides\n\nConstraints:\nShort",
    );
  });

  it("preserves line breaks inside a section", () => {
    expect(assemblePrompt({ constraints: "- one\n- two" })).toBe("Constraints:\n- one\n- two");
  });
});

describe("BUILDER_STEPS", () => {
  it("has one step per field, in field order, with only Examples optional", () => {
    expect(BUILDER_STEPS.map((s) => s.field)).toEqual([...BUILDER_FIELDS]);
    expect(BUILDER_STEPS.filter((s) => s.optional).map((s) => s.field)).toEqual(["examples"]);
  });
});
