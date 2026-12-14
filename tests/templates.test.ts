import { describe, expect, it } from "vitest";
import { TEMPLATE_CATEGORIES, TEMPLATES } from "@/data/templates";
import { LIMITS } from "@/lib/schemas";
import { filterTemplates, getTemplate, splitPlaceholders, templateBody } from "@/lib/templates";

describe("template data", () => {
  it("has at least 25 templates covering every category", () => {
    expect(TEMPLATES.length).toBeGreaterThanOrEqual(25);
    for (const c of TEMPLATE_CATEGORIES) {
      expect(TEMPLATES.some((t) => t.category === c.value), c.value).toBe(true);
    }
  });

  it("uses unique, URL-safe ids", () => {
    const ids = TEMPLATES.map((t) => t.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(id).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
  });

  it("gives every template a task, a placeholder and a body short enough to polish", () => {
    for (const t of TEMPLATES) {
      expect(t.fields.task.trim(), t.id).not.toBe("");
      const body = templateBody(t);
      expect(splitPlaceholders(body).some((p) => p.placeholder), t.id).toBe(true);
      expect(body.length, t.id).toBeLessThanOrEqual(LIMITS.promptMaxChars);
    }
  });
});

describe("filterTemplates", () => {
  it("returns everything with no filters", () => {
    expect(filterTemplates(TEMPLATES, {})).toHaveLength(TEMPLATES.length);
  });

  it("filters by category", () => {
    const coding = filterTemplates(TEMPLATES, { category: "coding" });
    expect(coding.length).toBeGreaterThan(0);
    expect(coding.every((t) => t.category === "coding")).toBe(true);
  });

  it("matches every word, case-insensitively, across title and prompt text", () => {
    expect(filterTemplates(TEMPLATES, { query: "SQL" }).map((t) => t.id)).toEqual(["sql-query"]);
    expect(filterTemplates(TEMPLATES, { query: "customer reply" }).map((t) => t.id)).toContain("customer-reply");
  });

  it("combines search and category, and returns nothing for nonsense", () => {
    expect(filterTemplates(TEMPLATES, { query: "SQL", category: "writing" })).toEqual([]);
    expect(filterTemplates(TEMPLATES, { query: "zzzqqq" })).toEqual([]);
  });
});

describe("getTemplate", () => {
  it("finds by id and handles missing ids", () => {
    expect(getTemplate("blog-post")?.title).toBe("Blog post");
    expect(getTemplate("nope")).toBeUndefined();
    expect(getTemplate(null)).toBeUndefined();
  });
});

describe("splitPlaceholders", () => {
  it("separates [PLACEHOLDERS] from plain text", () => {
    expect(splitPlaceholders("Write about [TOPIC] for [AUDIENCE].")).toEqual([
      { text: "Write about ", placeholder: false },
      { text: "[TOPIC]", placeholder: true },
      { text: " for ", placeholder: false },
      { text: "[AUDIENCE]", placeholder: true },
      { text: ".", placeholder: false },
    ]);
  });

  it("ignores unclosed brackets", () => {
    expect(splitPlaceholders("a [b")).toEqual([{ text: "a [b", placeholder: false }]);
  });
});
