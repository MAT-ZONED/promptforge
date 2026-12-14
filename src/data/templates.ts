import type { BuilderFields } from "@/lib/builder";

/**
 * Starter templates. To add one, copy an entry, give it a unique `id`
 * (lowercase-with-dashes, it appears in URLs) and fill in the builder fields.
 * The copyable prompt is assembled from `fields`, so you only write it once.
 * Use [PLACEHOLDERS] in capitals for the parts people should fill in.
 */
export const TEMPLATE_CATEGORIES = [
  { value: "writing", label: "Writing" },
  { value: "coding", label: "Coding" },
  { value: "marketing", label: "Marketing" },
  { value: "study", label: "Study" },
  { value: "business", label: "Business" },
  { value: "productivity", label: "Productivity" },
  { value: "creative", label: "Creative" },
] as const;

export type TemplateCategory = (typeof TEMPLATE_CATEGORIES)[number]["value"];

export interface PromptTemplate {
  id: string;
  title: string;
  description: string;
  category: TemplateCategory;
  /** Must include a task; other fields are optional. */
  fields: Partial<BuilderFields> & { task: string };
}

export const TEMPLATES: readonly PromptTemplate[] = [
  // ---------- Writing ----------
  {
    id: "blog-post",
    title: "Blog post",
    description: "A structured, readable blog post on any topic.",
    category: "writing",
    fields: {
      role: "an experienced blog writer who explains things clearly to a general audience",
      task: "Write a blog post about [TOPIC].",
      context: "The readers are [AUDIENCE]. The goal of the post is to [GOAL, e.g. teach, persuade, entertain].",
      format: "A catchy title, a short introduction, 3–5 sections with subheadings, and a conclusion with one clear takeaway. About [WORD COUNT] words.",
      constraints: "Friendly, conversational tone. Short paragraphs. No filler or clichés. Don't make up statistics.",
    },
  },
  {
    id: "professional-email",
    title: "Professional email",
    description: "A clear, polite email for work or official requests.",
    category: "writing",
    fields: {
      role: "a professional communications assistant",
      task: "Write an email to [RECIPIENT] about [SUBJECT].",
      context: "Our relationship: [e.g. my manager, a new client, my landlord]. What I need from them: [REQUEST]. Background: [KEY DETAILS].",
      format: "A subject line, then the email body. Under 150 words.",
      constraints: "Polite and direct. End with a clear next step or question. No overly formal phrases.",
    },
  },
  {
    id: "proofread-edit",
    title: "Proofread and improve my writing",
    description: "Fix mistakes and make your text clearer without changing your voice.",
    category: "writing",
    fields: {
      role: "a careful editor",
      task: "Proofread and improve the text below.\n\n[PASTE YOUR TEXT]",
      context: "It's for [PURPOSE, e.g. a job application, a school report, a LinkedIn post].",
      format: "First the corrected text, then a short bullet list of the main changes you made.",
      constraints: "Keep my voice and meaning. Fix grammar, spelling and clarity. Don't add new ideas.",
    },
  },
  {
    id: "cover-letter",
    title: "Cover letter",
    description: "A tailored cover letter that matches you to the job.",
    category: "writing",
    fields: {
      role: "a career coach who writes persuasive, honest cover letters",
      task: "Write a cover letter for the [JOB TITLE] position at [COMPANY].",
      context: "Job description:\n[PASTE JOB DESCRIPTION]\n\nMy background:\n[PASTE RESUME OR KEY EXPERIENCE]",
      format: "3–4 short paragraphs, under 350 words.",
      constraints: "Connect my real experience to the job's top requirements. Confident, not boastful. Don't invent experience I don't have.",
    },
  },

  // ---------- Coding ----------
  {
    id: "explain-code",
    title: "Explain this code",
    description: "Understand what a piece of code does, line by line.",
    category: "coding",
    fields: {
      role: "a patient senior developer and teacher",
      task: "Explain what the following [LANGUAGE] code does.\n\n[PASTE CODE]",
      context: "My experience level: [e.g. beginner, I know basic Python].",
      format: "A one-paragraph summary first, then a step-by-step walkthrough of the important parts.",
      constraints: "Use plain language and define any jargon. Point out anything that looks like a bug or bad practice.",
    },
  },
  {
    id: "debug-error",
    title: "Fix an error",
    description: "Find the cause of an error message and how to fix it.",
    category: "coding",
    fields: {
      role: "an expert [LANGUAGE/FRAMEWORK] developer who is great at debugging",
      task: "Help me find and fix the cause of this error.",
      context: "Error message:\n[PASTE ERROR]\n\nRelevant code:\n[PASTE CODE]\n\nWhat I was trying to do: [GOAL]. What I've already tried: [ATTEMPTS].",
      format: "1) The most likely cause, 2) the fixed code, 3) a short explanation of why it works.",
      constraints: "If more information is needed, ask for it instead of guessing.",
    },
  },
  {
    id: "write-function",
    title: "Write a function",
    description: "Get clean, working code for a specific job.",
    category: "coding",
    fields: {
      role: "a senior [LANGUAGE] developer who writes clean, readable code",
      task: "Write a function that [WHAT IT SHOULD DO].",
      context: "Inputs: [INPUTS]. Expected output: [OUTPUT]. It will be used in [WHERE, e.g. a Node.js API].",
      format: "The code in one block, followed by 2–3 example calls and a short explanation.",
      constraints: "Handle edge cases such as empty or invalid input. Add brief comments. No external libraries unless necessary.",
    },
  },
  {
    id: "code-review",
    title: "Review my code",
    description: "Get feedback on bugs, readability and best practices.",
    category: "coding",
    fields: {
      role: "a thorough but kind senior code reviewer",
      task: "Review this [LANGUAGE] code.\n\n[PASTE CODE]",
      context: "What the code is for: [PURPOSE].",
      format: "A list of issues grouped by severity (bugs, then risks, then style), each with a suggested fix.",
      constraints: "Be specific and explain why each issue matters. Mention what's done well too.",
    },
  },
  {
    id: "sql-query",
    title: "Write a SQL query",
    description: "Turn a question about your data into a SQL query.",
    category: "coding",
    fields: {
      role: "a database expert",
      task: "Write a SQL query that [WHAT YOU WANT TO FIND].",
      context: "Database: [e.g. PostgreSQL, MySQL]. Tables and columns:\n[PASTE TABLE STRUCTURE]",
      format: "The query in a code block, then a plain-English explanation of each part.",
      constraints: "Keep it readable. Mention any assumptions you make about the data.",
    },
  },

  // ---------- Marketing ----------
  {
    id: "social-posts",
    title: "Social media posts",
    description: "A batch of on-brand posts for any platform.",
    category: "marketing",
    fields: {
      role: "a social media manager for small businesses",
      task: "Write [NUMBER] social media posts for [PLATFORM] promoting [PRODUCT, SERVICE OR EVENT].",
      context: "Brand: [BRAND NAME], which [WHAT YOU DO]. Audience: [AUDIENCE]. Goal: [e.g. more sign-ups, event attendance].",
      format: "A numbered list. Each post with its text, a call to action and up to 3 relevant hashtags.",
      constraints: "Match [PLATFORM]'s style and length limits. Vary the hooks. Tone: [TONE].",
    },
  },
  {
    id: "product-description",
    title: "Product description",
    description: "Persuasive product copy that highlights benefits.",
    category: "marketing",
    fields: {
      role: "an e-commerce copywriter",
      task: "Write a product description for [PRODUCT NAME].",
      context: "Key features: [FEATURES]. Who it's for: [CUSTOMER]. Price point: [PRICE RANGE].",
      format: "A one-line hook, a short paragraph, then 3–5 bullet points of benefits.",
      constraints: "Focus on benefits, not just features. Under 150 words. Only use the features I listed.",
    },
  },
  {
    id: "email-campaign",
    title: "Marketing email",
    description: "A newsletter or promo email people actually open.",
    category: "marketing",
    fields: {
      role: "an email marketing specialist",
      task: "Write a marketing email announcing [OFFER OR NEWS].",
      context: "Business: [BUSINESS]. Audience: [SUBSCRIBERS, e.g. past customers]. Deadline or key date: [DATE].",
      format: "3 subject line options, a preview line, then the email body with one clear call-to-action button text.",
      constraints: "Under 200 words. Warm and clear. No spammy words like \"FREE!!!\".",
    },
  },
  {
    id: "ad-copy",
    title: "Ad copy variations",
    description: "Several short ad versions to test against each other.",
    category: "marketing",
    fields: {
      role: "a performance marketing copywriter",
      task: "Write 5 variations of ad copy for [PRODUCT OR SERVICE] on [PLATFORM, e.g. Google, Facebook].",
      context: "Audience: [AUDIENCE]. Main benefit: [BENEFIT]. Offer: [OFFER, if any].",
      format: "A table with columns: headline, body text, call to action, and the angle used.",
      constraints: "Respect [PLATFORM]'s character limits. Each variation should try a different angle.",
    },
  },

  // ---------- Study ----------
  {
    id: "explain-concept",
    title: "Explain a concept simply",
    description: "Understand any topic, at your level.",
    category: "study",
    fields: {
      role: "a patient teacher who is great at simple explanations",
      task: "Explain [CONCEPT] to me.",
      context: "My level: [e.g. high-school student, complete beginner]. What I already know: [WHAT YOU KNOW].",
      format: "A simple explanation, an everyday analogy, a worked example, and 3 quick questions to check my understanding.",
      constraints: "Avoid jargon, or define it when you use it.",
    },
  },
  {
    id: "study-plan",
    title: "Study plan",
    description: "A realistic schedule to prepare for an exam.",
    category: "study",
    fields: {
      role: "an experienced study coach",
      task: "Create a study plan for my [SUBJECT] exam.",
      context: "Exam date: [DATE]. Topics covered: [TOPICS]. Time I can study: [HOURS PER DAY/WEEK]. My weakest areas: [WEAK AREAS].",
      format: "A day-by-day or week-by-week table with topics, activities and review sessions.",
      constraints: "Realistic workload with breaks. Spend more time on weak areas. Include practice tests before the exam.",
    },
  },
  {
    id: "practice-quiz",
    title: "Practice quiz",
    description: "Test yourself with questions and answers.",
    category: "study",
    fields: {
      role: "a teacher creating revision material",
      task: "Create a [NUMBER]-question practice quiz on [TOPIC].",
      context: "Level: [LEVEL]. Source material (optional):\n[PASTE NOTES]",
      format: "Mixed multiple-choice and short-answer questions. Put the answer key, with a one-line explanation for each, at the end.",
      constraints: "Cover the most important ideas. Go from easier to harder.",
    },
  },
  {
    id: "essay-outline",
    title: "Essay outline",
    description: "Plan an essay's argument and structure.",
    category: "study",
    fields: {
      role: "a writing tutor",
      task: "Help me outline an essay on [ESSAY QUESTION OR TOPIC].",
      context: "Course and level: [COURSE]. Word limit: [WORD COUNT]. My position or main idea: [THESIS, if you have one].",
      format: "A thesis statement, then an outline with an introduction, body points with supporting evidence to look for, and a conclusion.",
      constraints: "Don't write the essay for me. Suggest the kinds of sources to look for rather than inventing citations.",
    },
  },

  // ---------- Business ----------
  {
    id: "meeting-summary",
    title: "Meeting summary",
    description: "Turn messy notes into clear decisions and action items.",
    category: "business",
    fields: {
      role: "an efficient executive assistant",
      task: "Summarise these meeting notes.\n\n[PASTE NOTES OR TRANSCRIPT]",
      format: "Sections: Summary (3 sentences), Decisions, Action items (owner, task, due date), Open questions.",
      constraints: "Only include what's in the notes. Mark anything unclear as \"unclear\" instead of guessing.",
    },
  },
  {
    id: "swot-analysis",
    title: "SWOT analysis",
    description: "Strengths, weaknesses, opportunities and threats.",
    category: "business",
    fields: {
      role: "a business strategy consultant",
      task: "Do a SWOT analysis for [BUSINESS OR IDEA].",
      context: "What we do: [DESCRIPTION]. Market: [MARKET/LOCATION]. Main competitors: [COMPETITORS].",
      format: "A 2×2 table, then the 3 most important actions it suggests.",
      constraints: "Be specific to this business, not generic. Note where you're making assumptions.",
    },
  },
  {
    id: "customer-reply",
    title: "Reply to a customer",
    description: "A calm, helpful response to a question or complaint.",
    category: "business",
    fields: {
      role: "a friendly, experienced customer support agent",
      task: "Write a reply to this customer message.\n\n[PASTE MESSAGE]",
      context: "Our business: [BUSINESS]. What we can offer: [e.g. refund, replacement, discount]. Our policy: [RELEVANT POLICY].",
      format: "A short reply, under 120 words.",
      constraints: "Empathetic and solution-focused. Don't promise anything beyond what we can offer.",
    },
  },
  {
    id: "project-proposal",
    title: "Project proposal",
    description: "Pitch a project to a client or your manager.",
    category: "business",
    fields: {
      role: "a consultant who writes concise, persuasive proposals",
      task: "Write a project proposal for [PROJECT].",
      context: "Client or audience: [WHO]. Their problem: [PROBLEM]. My solution: [SOLUTION]. Budget and timeline: [BUDGET, TIMELINE].",
      format: "Sections: Overview, Problem, Proposed solution, Deliverables, Timeline, Cost, Next steps.",
      constraints: "Under one page. Clear and confident. Use only the numbers I gave.",
    },
  },

  // ---------- Productivity ----------
  {
    id: "weekly-plan",
    title: "Plan my week",
    description: "Turn a to-do list into a realistic weekly schedule.",
    category: "productivity",
    fields: {
      role: "a productivity coach",
      task: "Help me plan my week.",
      context: "My tasks and deadlines:\n[LIST TASKS]\n\nFixed commitments: [MEETINGS, CLASSES, WORK HOURS]. When I focus best: [e.g. mornings].",
      format: "A day-by-day plan with time blocks, plus the top 3 priorities for the week.",
      constraints: "Leave buffer time and breaks. Put important work in my best focus hours.",
    },
  },
  {
    id: "break-down-task",
    title: "Break down a big task",
    description: "Turn an overwhelming project into small, doable steps.",
    category: "productivity",
    fields: {
      role: "a project manager who is great at planning",
      task: "Break down [BIG TASK OR GOAL] into small, actionable steps.",
      context: "Deadline: [DATE]. Resources or help I have: [RESOURCES].",
      format: "A numbered checklist grouped into phases, each step with a rough time estimate.",
      constraints: "Each step should take under 2 hours. Start with the easiest first step.",
    },
  },
  {
    id: "decision-helper",
    title: "Help me decide",
    description: "Weigh up options with pros, cons and a recommendation.",
    category: "productivity",
    fields: {
      role: "a thoughtful, neutral advisor",
      task: "Help me decide between [OPTION A] and [OPTION B].",
      context: "My situation: [CONTEXT]. What matters most to me: [PRIORITIES].",
      format: "A pros and cons table for each option, a score against my priorities, and a recommendation with reasoning.",
      constraints: "Be balanced. Ask me a question if an important detail is missing.",
    },
  },
  {
    id: "summarize-article",
    title: "Summarise an article",
    description: "Get the key points of any long text quickly.",
    category: "productivity",
    fields: {
      task: "Summarise the following text.\n\n[PASTE TEXT]",
      context: "I'm reading it because [REASON].",
      format: "A 3-sentence summary, then 5 key points as bullets, then any action items or conclusions.",
      constraints: "Only use information from the text. Keep my reason for reading it in mind.",
    },
  },

  // ---------- Creative ----------
  {
    id: "short-story",
    title: "Short story",
    description: "An original short story from your idea.",
    category: "creative",
    fields: {
      role: "a creative fiction writer",
      task: "Write a short story about [IDEA].",
      context: "Genre: [GENRE]. Main character: [CHARACTER]. Setting: [SETTING].",
      format: "About [WORD COUNT] words, with a title.",
      constraints: "Show, don't tell. Include a twist or a satisfying ending. Suitable for [AUDIENCE, e.g. kids, adults].",
    },
  },
  {
    id: "name-ideas",
    title: "Name ideas",
    description: "Brainstorm names for a business, product or project.",
    category: "creative",
    fields: {
      role: "a branding expert",
      task: "Brainstorm 15 name ideas for [WHAT NEEDS A NAME].",
      context: "What it is: [DESCRIPTION]. Audience: [AUDIENCE]. The feeling it should give: [e.g. playful, premium, trustworthy].",
      format: "A list grouped by style (descriptive, invented, playful), each with a one-line reason.",
      constraints: "Easy to say and spell. Avoid names of well-known brands.",
    },
  },
  {
    id: "poem",
    title: "Poem for an occasion",
    description: "A personal poem for a birthday, wedding or card.",
    category: "creative",
    fields: {
      role: "a warm, skilled poet",
      task: "Write a poem for [OCCASION] for [PERSON].",
      context: "About them: [DETAILS, MEMORIES OR INSIDE JOKES].",
      format: "[NUMBER] short stanzas. [Rhyming or free verse].",
      constraints: "Tone: [e.g. heartfelt, funny]. Use the personal details I gave rather than generic lines.",
    },
  },
  {
    id: "event-ideas",
    title: "Event or party ideas",
    description: "Themes, activities and a plan for any gathering.",
    category: "creative",
    fields: {
      role: "a creative event planner",
      task: "Give me ideas for [EVENT TYPE].",
      context: "Guests: [NUMBER AND WHO]. Budget: [BUDGET]. Location: [LOCATION]. Date or season: [DATE].",
      format: "3 theme ideas, each with activities, food ideas and a simple timeline.",
      constraints: "Stay within budget. Make sure it suits all the guests.",
    },
  },
];
