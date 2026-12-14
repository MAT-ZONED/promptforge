/**
 * Choices shown in the improver's selectors. The `value` is what the API receives;
 * `label` is what people see. Add or remove entries here and the UI and validation follow.
 */
export const TARGET_AIS = [
  { value: "chatgpt", label: "ChatGPT" },
  { value: "claude", label: "Claude" },
  { value: "gemini", label: "Gemini" },
  { value: "other", label: "Other" },
] as const;

export const GOALS = [
  { value: "writing", label: "Writing" },
  { value: "coding", label: "Coding" },
  { value: "research", label: "Research" },
  { value: "marketing", label: "Marketing" },
  { value: "learning", label: "Learning" },
  { value: "business", label: "Business" },
  { value: "other", label: "Other" },
] as const;

export const TONES = [
  { value: "friendly", label: "Friendly" },
  { value: "professional", label: "Professional" },
  { value: "casual", label: "Casual" },
  { value: "confident", label: "Confident" },
  { value: "academic", label: "Academic" },
  { value: "playful", label: "Playful" },
] as const;

export const LENGTHS = [
  { value: "short", label: "Short (a few sentences)" },
  { value: "medium", label: "Medium (a few paragraphs)" },
  { value: "long", label: "Long and detailed" },
] as const;

type Values<T extends ReadonlyArray<{ value: string }>> = T[number]["value"];

export type TargetAI = Values<typeof TARGET_AIS>;
export type Goal = Values<typeof GOALS>;
export type Tone = Values<typeof TONES>;
export type Length = Values<typeof LENGTHS>;

export function values<T extends ReadonlyArray<{ value: string }>>(options: T): [Values<T>, ...Values<T>[]] {
  return options.map((o) => o.value) as [Values<T>, ...Values<T>[]];
}

export function labelFor(options: ReadonlyArray<{ value: string; label: string }>, value: string | undefined): string | undefined {
  return options.find((o) => o.value === value)?.label;
}
