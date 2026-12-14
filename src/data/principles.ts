/** Content for the Learn page. Edit freely; the page renders whatever is here, in order. */
export interface Principle {
  id: string;
  title: string;
  summary: string;
  why: string;
  weak: string;
  strong: string;
  tip: string;
}

export const PRINCIPLES: readonly Principle[] = [
  {
    id: "be-specific",
    title: "Be specific",
    summary: "Say exactly what you want, not just the topic.",
    why: "The AI can't read your mind. A vague request gets a generic answer that fits everyone and no one.",
    weak: "Write about dogs.",
    strong: "Write a 300-word guide for first-time owners on how to house-train a puppy in its first two weeks.",
    tip: "Start with an action word (write, explain, compare, plan) and name the result you want.",
  },
  {
    id: "give-context",
    title: "Give context",
    summary: "Explain who it's for, why you need it, and your situation.",
    why: "Context is what turns a generic answer into one that fits you: your audience, your level, your constraints.",
    weak: "Help me write a speech.",
    strong:
      "Help me write a 3-minute speech for my sister's wedding. I'm her older brother, the guests are mostly family, and I want it warm and a little funny.",
    tip: "Ask yourself: what would a human expert need to know before helping me?",
  },
  {
    id: "assign-a-role",
    title: "Assign a role",
    summary: "Tell the AI who to be.",
    why: "A role sets the expertise, vocabulary and point of view. \"A doctor\" and \"a children's author\" explain things very differently.",
    weak: "Explain how vaccines work.",
    strong: "You are a friendly science teacher. Explain how vaccines work to a curious 10-year-old.",
    tip: "Pick the person you'd ideally ask in real life.",
  },
  {
    id: "define-the-format",
    title: "Define the format",
    summary: "Describe what the answer should look like.",
    why: "Without a format, you get whatever the AI defaults to, often long paragraphs. Asking for a shape saves editing time.",
    weak: "Give me ideas for my bakery's Instagram.",
    strong: "Give me 10 Instagram post ideas for my bakery as a table with columns: idea, caption (under 20 words), best day to post.",
    tip: "Lists, tables, word counts, headings, number of options: all fair game.",
  },
  {
    id: "give-examples",
    title: "Give examples",
    summary: "Show what good looks like.",
    why: "One example communicates tone and style better than a paragraph of description. The AI will match it.",
    weak: "Write product names for my candles.",
    strong:
      "Write 10 names for my hand-poured candles. I like short, cosy names like \"Sunday Morning\" and \"Rainy Window\". Avoid anything that sounds corporate.",
    tip: "Also say what you don't want. A bad example is useful too.",
  },
  {
    id: "iterate",
    title: "Iterate",
    summary: "Treat the first answer as a draft, not the final word.",
    why: "Even great prompts rarely land perfectly the first time. Small follow-ups get you from good to exactly right.",
    weak: "(Accepting the first answer, or starting over from scratch.)",
    strong: "That's close. Make it shorter, drop the second point, and make the opening line more surprising.",
    tip: "Point to what works and what doesn't. Specific feedback beats \"make it better\".",
  },
];
