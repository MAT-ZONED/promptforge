import { TEMPLATE_CATEGORIES, TEMPLATES, type PromptTemplate, type TemplateCategory } from "@/data/templates";
import { assemblePrompt } from "./builder";

/** The copy-ready prompt for a template. */
export function templateBody(template: PromptTemplate): string {
  return assemblePrompt(template.fields);
}

export function getTemplate(id: string | null | undefined): PromptTemplate | undefined {
  return id ? TEMPLATES.find((t) => t.id === id) : undefined;
}

export function categoryLabel(category: TemplateCategory): string {
  return TEMPLATE_CATEGORIES.find((c) => c.value === category)?.label ?? category;
}

export interface TemplateFilter {
  query?: string;
  category?: TemplateCategory | "all";
}

/**
 * Case-insensitive search across title, description, category and prompt text.
 * Every word in the query must match somewhere, so "email customer" finds "Reply to a customer".
 */
export function filterTemplates(templates: readonly PromptTemplate[], { query = "", category = "all" }: TemplateFilter): PromptTemplate[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  return templates.filter((t) => {
    if (category !== "all" && t.category !== category) return false;
    if (words.length === 0) return true;
    const haystack = [t.title, t.description, categoryLabel(t.category), templateBody(t)].join(" ").toLowerCase();
    return words.every((w) => haystack.includes(w));
  });
}

/** Split text into plain and [PLACEHOLDER] parts, for highlighting. */
export function splitPlaceholders(text: string): Array<{ text: string; placeholder: boolean }> {
  return text
    .split(/(\[[^\]\n]+\])/g)
    .filter(Boolean)
    .map((part) => ({ text: part, placeholder: /^\[[^\]\n]+\]$/.test(part) }));
}
