/** The parts of a prompt the Guided Builder collects, in wizard order. */
export const BUILDER_FIELDS = ["role", "task", "context", "format", "constraints", "examples"] as const;

export type BuilderField = (typeof BUILDER_FIELDS)[number];
export type BuilderFields = Record<BuilderField, string>;

export const EMPTY_FIELDS: BuilderFields = { role: "", task: "", context: "", format: "", constraints: "", examples: "" };

export interface BuilderStep {
  field: BuilderField;
  title: string;
  question: string;
  explanation: string;
  example: string;
  placeholder: string;
  optional?: boolean;
}

export const BUILDER_STEPS: readonly BuilderStep[] = [
  {
    field: "role",
    title: "Role",
    question: "Who should the AI act as?",
    explanation:
      "Giving the AI a role tells it which expertise and point of view to use. Think of who you'd ask in real life.",
    example: "an experienced career coach who helps people move into tech jobs",
    placeholder: "e.g. a friendly maths tutor",
  },
  {
    field: "task",
    title: "Task",
    question: "What exactly do you want it to do?",
    explanation:
      "Start with an action word (write, explain, summarise, plan, fix) and say what the result is for. This is the most important step.",
    example: "Rewrite my resume summary so it highlights the skills that carry over from teaching to UX design.",
    placeholder: "e.g. Explain how compound interest works",
  },
  {
    field: "context",
    title: "Context",
    question: "What background does the AI need?",
    explanation:
      "The AI only knows what you tell it. Add who it's for, your situation, and anything you've already tried.",
    example:
      "I taught high-school science for 6 years. I've finished a UX bootcamp and built 3 portfolio projects. I'm applying for junior roles.",
    placeholder: "e.g. I'm 17 and studying for my final exams",
  },
  {
    field: "format",
    title: "Format",
    question: "How should the answer look?",
    explanation: "Say the shape you want: a list, a table, an email, steps, a word count, headings. It saves a lot of back-and-forth.",
    example: "Give me 3 alternative versions as a numbered list, each under 60 words.",
    placeholder: "e.g. A short table with pros and cons",
  },
  {
    field: "constraints",
    title: "Constraints",
    question: "Any rules or limits?",
    explanation: "Tone, things to avoid, reading level, length limits. Rules stop the AI from drifting off course.",
    example: "Friendly but professional. Avoid buzzwords like \"passionate\". Don't invent experience I don't have.",
    placeholder: "e.g. Use simple words, no jargon",
  },
  {
    field: "examples",
    title: "Examples",
    question: "Can you show what good looks like?",
    explanation: "Optional, but powerful. A short sample of the style or quality you want is worth a paragraph of instructions.",
    example: "Here's a summary style I like: \"Designer who turns messy problems into simple, friendly interfaces.\"",
    placeholder: "Paste an example, or leave this empty",
    optional: true,
  },
];

const SECTION_LABELS: Record<Exclude<BuilderField, "role">, string> = {
  task: "Task",
  context: "Context",
  format: "Format",
  constraints: "Constraints",
  examples: "Examples",
};

/** Ensure text ends with sentence punctuation, so "You are a coach" reads as a sentence. */
function asSentence(text: string): string {
  return /[.!?:)"'”]$/.test(text) ? text : `${text}.`;
}

function roleSentence(role: string): string {
  // Accept "You are…", "Act as…" or just "a career coach".
  if (/^(you are|you're|act as|pretend to be|imagine you are)\b/i.test(role)) {
    return asSentence(role.charAt(0).toUpperCase() + role.slice(1));
  }
  return asSentence(`You are ${role}`);
}

/**
 * Assemble the builder fields into one prompt. Empty fields are skipped; the role
 * becomes an opening sentence and every other field becomes a labelled section.
 */
export function assemblePrompt(fields: Partial<BuilderFields>): string {
  const parts: string[] = [];

  const role = fields.role?.trim();
  if (role) parts.push(roleSentence(role));

  for (const field of BUILDER_FIELDS) {
    if (field === "role") continue;
    const value = fields[field]?.trim();
    if (value) parts.push(`${SECTION_LABELS[field]}:\n${value}`);
  }

  return parts.join("\n\n");
}
