import type { Goal, Length, TargetAI } from "./options";
import type { ImproveRequest, ImproveResult } from "./schemas";

/**
 * The built-in improver: no AI, no API key, no cost. It restructures the prompt with fixed rules
 * (role, task, context, format, rules), fills gaps with [PLACEHOLDERS] and asks about what's missing.
 * Used when no ANTHROPIC_API_KEY is set, or when the AI is unavailable. Pure, so it's easy to test.
 */

type Topic = "audience" | "purpose" | "length" | "format" | "tone" | "example";

/** Follow-up questions, in the order they're asked. `label` tags the answer in the details section. */
const FOLLOW_UPS: ReadonlyArray<{ topic: Topic; label: string; question: string }> = [
  { topic: "audience", label: "Audience", question: "Who is this for (for example: beginners, my manager, customers)?" },
  { topic: "purpose", label: "Purpose", question: "What will you use the result for, or what should it help you achieve?" },
  { topic: "length", label: "Length", question: "How long should the answer be (for example: 3 bullet points, or about 300 words)?" },
  { topic: "format", label: "Format", question: "How should the answer be laid out (for example: a list, a table, an email, step-by-step)?" },
  { topic: "tone", label: "Tone", question: "What tone should it have (for example: friendly, formal, funny)?" },
  { topic: "example", label: "Example or things to avoid", question: "Is there an example of what you like, or anything the AI should avoid?" },
];

const PATTERNS: Record<Topic | "role", RegExp> = {
  role: /\b(you are|you're|act as|acting as|pretend to be|take the role|as an? (expert|experienced|professional|senior|teacher|coach))\b/i,
  audience:
    /\b(audience|readers?|for (my|our|a|an|the) \w+|to (my|our) \w+|beginners?|students?|customers?|clients?|kids|children|my (boss|manager|team|class)|non-technical|experts?)\b/i,
  purpose: /\b(because|so that|so i can|in order to|goal|purpose|i need|i want|i'm trying|i am trying|to help me|for my)\b/i,
  length:
    /\b(\d+[\s-]*(words?|sentences?|paragraphs?|pages?|bullets?|bullet points|points|items|ideas|tips|steps|lines|minutes?)|short|brief|concise|detailed|in depth|one[- ]page|tweet)\b/i,
  format:
    /\b(list|bullet|bullets|table|step[- ]by[- ]step|steps|paragraphs?|outline|json|csv|email|essay|summary|headings?|code block|markdown|slides?|script|tweet|post|letter)\b/i,
  tone: /\b(tone|formal|informal|casual|friendly|professional|funny|humou?rous|playful|serious|warm|confident|academic|persuasive)\b/i,
  example: /\b(for example|example|e\.g\.|such as|for instance|like this|avoid|don't|do not|never)\b/i,
};

const ROLE_BY_GOAL: Record<Goal, string> = {
  writing: "an experienced writer and editor",
  coding: "a senior software engineer who explains things clearly",
  research: "a careful researcher who separates facts from opinions",
  marketing: "an experienced marketing copywriter",
  learning: "a patient teacher who explains things simply",
  business: "an experienced business consultant",
  other: "a knowledgeable expert on this topic",
};

/** Guesses a goal from keywords when the user didn't pick one. */
const GOAL_HINTS: ReadonlyArray<[Goal, RegExp]> = [
  ["coding", /\b(code|function|bug|error|python|javascript|typescript|sql|api|script|program|debug|app)\b/i],
  ["marketing", /\b(marketing|ad|ads|campaign|slogan|brand|product description|social media|instagram|linkedin|seo|sales)\b/i],
  ["learning", /\b(explain|learn|understand|study|exam|quiz|teach|lesson|homework)\b/i],
  ["research", /\b(research|compare|sources?|evidence|studies|analy[sz]e|pros and cons)\b/i],
  ["business", /\b(business|meeting|strategy|proposal|client|report|plan|budget|startup)\b/i],
  ["writing", /\b(write|essay|story|blog|article|email|letter|poem|speech|rewrite|edit)\b/i],
];

const FORMAT_BY_GOAL: Record<Goal, string> = {
  writing: "Well-organised paragraphs with a clear opening and ending.",
  coding: "Code in a code block, then a short explanation of how it works.",
  research: "A short summary first, then the key points as bullets. Mention where facts come from.",
  marketing: "Ready-to-use copy. Offer 2–3 options so I can pick one.",
  learning: "A simple explanation first, then an example, then a short recap.",
  business: "Clear headings and bullet points, ending with recommended next steps.",
  other: "Clear headings or bullet points where they help.",
};

const LENGTH_TEXT: Record<Length, string> = {
  short: "Keep it short: a few sentences.",
  medium: "Aim for a few paragraphs.",
  long: "Be thorough and detailed.",
};

const AI_NAMES: Record<TargetAI, string> = { chatgpt: "ChatGPT", claude: "Claude", gemini: "Gemini", other: "any AI" };

type Style = "xml" | "markdown" | "plain";
interface Section {
  title: string;
  tag: string;
  lines: string[];
}

const DETAILS: Pick<Section, "title" | "tag"> = { title: "Details from me", tag: "details_from_me" };
const STRUCTURED_INPUT = /^(Task|Context|Format|Constraints|Examples):\s*$/im;

/** 0–10 clarity score from simple checks. Mirrors the rubric idea in the AI system prompt. */
export function scorePrompt(text: string): number {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  const has = (k: keyof typeof PATTERNS) => PATTERNS[k].test(text);
  let score = 0;
  score += words >= 40 ? 3 : words >= 15 ? 2 : words >= 5 ? 1 : 0; // a specific task
  score += Math.min(2, Number(has("audience")) + Number(has("purpose"))); // context
  score += Number(has("format")) + Number(has("length")); // what the answer looks like
  score += Number(has("role"));
  score += Number(has("tone"));
  score += Number(has("example"));
  return Math.min(10, score);
}

export function improveBasic(req: ImproveRequest): ImproveResult {
  const goal = req.goal && req.goal !== "other" ? req.goal : guessGoal(req.prompt);
  const structured = STRUCTURED_INPUT.test(req.prompt);
  const style: Style = structured ? "plain" : req.targetAI === "claude" ? "xml" : "markdown";

  // Details: answers from earlier rounds (kept in the previous version) plus this round's answers.
  const labelOf = new Map(FOLLOW_UPS.map((f) => [f.question, f.label]));
  const details = new Map(readDetails(req.previousImproved ?? ""));
  for (const a of req.followUpAnswers ?? []) details.set(labelOf.get(a.question) ?? a.question.replace(/\?$/, ""), a.answer);

  const answered = new Set(FOLLOW_UPS.filter((f) => details.has(f.label)).map((f) => f.topic));
  const allText = [req.prompt, ...details.values()].join("\n");
  const covered = (t: Topic) =>
    answered.has(t) ||
    PATTERNS[t].test(allText) ||
    (t === "tone" && !!req.tone) ||
    (t === "length" && !!req.length);

  const changes: ImproveResult["changes"] = [];
  const sections: Section[] = [];

  // Role
  const hasRole = PATTERNS.role.test(req.prompt);
  const role = hasRole ? null : ROLE_BY_GOAL[goal];
  if (role) changes.push({ change: `Gave the AI a role: ${role}`, why: "Telling the AI who to be gets answers with the right expertise and style." });

  // Task
  const task = tidy(req.prompt);
  if (!structured) {
    sections.push({ title: "Task", tag: "task", lines: [task] });
    changes.push({ change: "Put your request in its own Task section", why: "A clearly labelled task shows the AI exactly what you want." });
  }

  // Context
  const context: string[] = [];
  if (!covered("audience")) context.push("Audience: [WHO IS THIS FOR?]");
  if (!covered("purpose")) context.push("Purpose: [WHAT IS THIS FOR?]");
  if (context.length) {
    sections.push({ title: "Context", tag: "context", lines: context });
    changes.push({ change: "Added [PLACEHOLDERS] for missing context", why: "Fill these in so the AI doesn't have to guess who it's for or why." });
  }

  // Format
  const format: string[] = [];
  if (!covered("format")) format.push(FORMAT_BY_GOAL[goal]);
  if (req.length) format.push(LENGTH_TEXT[req.length]);
  if (req.tone) format.push(`Tone: ${req.tone}.`);
  if (format.length) {
    sections.push({ title: "Format", tag: "format", lines: format });
    changes.push({
      change: req.tone || req.length ? "Described the format, length and tone you chose" : "Suggested a format for the answer",
      why: "Saying how the answer should look saves you rewriting it afterwards.",
    });
  }

  // Details from the user's answers
  if (details.size) {
    sections.push({ ...DETAILS, lines: [...details].map(([label, answer]) => `- ${label}: ${answer}`) });
    changes.push({ change: "Added your answers as details", why: "Specific details are what turn a generic answer into one that fits you." });
  }

  // Rules
  const rules = ["If something important is unclear, ask me before answering."];
  if (goal === "research" || goal === "learning" || goal === "business") rules.push("Don't make up facts. Say so if you're not sure.");
  sections.push({ title: "Rules", tag: "rules", lines: rules });
  changes.push({ change: "Added ground rules", why: "They stop the AI from guessing or inventing things." });

  if (style !== "plain" && req.targetAI && req.targetAI !== "other") {
    changes.push({
      change: style === "xml" ? "Used XML-style tags for Claude" : `Used headings for ${AI_NAMES[req.targetAI]}`,
      why: style === "xml" ? "Claude follows tagged sections especially well." : "Headings make each part of the prompt easy to follow.",
    });
  }

  const body = structured ? [task, ...sections.map((s) => render(s, "plain"))] : sections.map((s) => render(s, style));
  const improvedPrompt = [role ? `You are ${role}.` : null, ...body].filter(Boolean).join("\n\n");

  const original = scorePrompt(req.prompt);
  const improved = Math.max(original, scorePrompt(improvedPrompt) - placeholderCount(improvedPrompt));

  return {
    improvedPrompt,
    changes: changes.slice(0, 8),
    scores: { original, improved: Math.min(10, Math.max(improved, original + 1)) },
    followUpQuestions: FOLLOW_UPS.filter((f) => !covered(f.topic))
      .slice(0, 3)
      .map((f) => f.question),
    mode: "basic",
  };
}

function guessGoal(text: string): Goal {
  return GOAL_HINTS.find(([, re]) => re.test(text))?.[0] ?? "other";
}

/** Trim, capitalise the first letter, and end with punctuation. */
function tidy(text: string): string {
  const t = text.trim();
  const capped = t.charAt(0).toUpperCase() + t.slice(1);
  return /[.!?:)\]"'`]$/.test(capped) ? capped : `${capped}.`;
}

function render(section: Section, style: Style): string {
  const body = section.lines.join("\n");
  if (style === "xml") return `<${section.tag}>\n${body}\n</${section.tag}>`;
  if (style === "markdown") return `## ${section.title}\n${body}`;
  return `${section.title}:\n${body}`;
}

/** Reads "- Label: answer" lines back out of the details section of a previous version (any style). */
function readDetails(previous: string): Array<[string, string]> {
  const lines = previous.split("\n");
  const start = lines.findIndex((l) => {
    const s = l.trim();
    return s === `## ${DETAILS.title}` || s === `<${DETAILS.tag}>` || s === `${DETAILS.title}:`;
  });
  if (start === -1) return [];
  const out: Array<[string, string]> = [];
  for (const line of lines.slice(start + 1)) {
    const m = /^- ([^:]+): (.+)$/.exec(line.trim());
    if (!m) break;
    out.push([m[1], m[2]]);
  }
  return out;
}

function placeholderCount(text: string): number {
  return (text.match(/\[[A-Z][A-Z0-9 ,'?/-]*\]/g) ?? []).length;
}
