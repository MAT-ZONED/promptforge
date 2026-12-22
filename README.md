# PromptForge

PromptForge helps everyday people write better prompts for AI tools such as ChatGPT, Claude and Gemini. Paste a vague idea or a weak prompt and get a clear, well-structured prompt you can copy into any AI in under a minute.

> "PromptForge" is a placeholder name. Change it in one place: `src/config/site.ts`.

## Features

- **Prompt Improver** (home page): rewrites your prompt (with Claude, or free built-in rules when no API key is set) and shows the improved prompt, what changed and why, a before/after clarity score, and follow-up questions. Answer them and press **Improve again** to refine it.
- **Guided Builder**: a six-step wizard (Role, Task, Context, Format, Constraints, Examples) with plain-English help, a live preview, and **Polish**, which runs the assembled prompt through the improver.
- **Template Library**: 29 starter templates across 7 categories, with search, category filters, **Use this template** (opens in the Builder) and **Copy**.
- **Learn**: six principles of good prompting, each with a weak vs. strong example.
- **My Prompts**: save prompts with a title and tags; view, copy, rename and delete them. Stored in the browser, or in the account when signed in.
- **Accounts and AI trial** (optional): Google sign-in, 5 free AI prompts per account, and a site-wide daily cap. See [SETUP-ACCOUNTS.md](SETUP-ACCOUNTS.md).
- Light and dark mode, responsive, keyboard and screen-reader friendly.

## Tech stack

Next.js 16 (App Router) · TypeScript · Tailwind CSS 4 · Supabase (optional) · Zod · Anthropic TypeScript SDK · Vitest

## Getting started

Requirements: Node.js 20.9 or newer (tested on Node 24). An [Anthropic API key](https://console.anthropic.com/settings/keys) is optional.

### AI mode and basic mode

- **Basic mode (no key, free):** with no `ANTHROPIC_API_KEY`, the improver uses built-in rules (`src/lib/basic-improver.ts`). It adds a role, a clear task, missing-context [PLACEHOLDERS], a suggested format, your chosen tone and length, and ground rules; scores clarity with simple checks; and asks about what is missing. It organises what you wrote rather than truly rewriting it.
- **AI mode (with a key):** Claude rewrites the prompt. If the AI is unavailable (bad key, outage), the site falls back to basic mode automatically.
- **AI mode with accounts:** once Supabase is set up, only signed-in people with trial prompts left get the AI. Everyone else gets basic mode. **Without accounts, an API key lets every visitor use the AI at your cost.**

```bash
npm install
cp .env.example .env.local    # Windows PowerShell: Copy-Item .env.example .env.local
# optional: edit .env.local and set ANTHROPIC_API_KEY for AI mode
npm run dev
```

Open http://localhost:3000. Everything works without a key; Improve and Polish use basic mode.

### Environment variables

| Variable | Required | Default | What it does |
| --- | --- | --- | --- |
| `ANTHROPIC_API_KEY` | No | – | Your Anthropic API key. Leave it out for the free basic mode. Read only on the server; never sent to the browser. |
| `ANTHROPIC_MODEL` | No | `claude-haiku-5-5` | Claude model used to rewrite prompts. Haiku is the cheapest; `claude-sonnet-5-6` and `claude-opus-5-6` cost about 20 and 40 times more. |
| `ANTHROPIC_EFFORT` | No | `low` | How much the model thinks: `low`, `medium`, `high`, `xhigh`, `max`. Higher is slower and costs more. |
| `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY` | No | – | Turn on accounts and the AI trial. Set all three or none. Read only on the server. |
| `AI_DAILY_LIMIT` | No | `200` | Most AI prompts the whole site uses per day, when accounts are on. |
| `EMAIL_SIGN_IN` | No | `off` | Set to `on` once an email service is connected in Supabase. |
| `NEXT_PUBLIC_SITE_URL` | No | `http://localhost:3000` | Your public URL, used for Open Graph images, `robots.txt` and the sitemap. |

### Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` / `npm start` | Production build / serve it |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript, no output |
| `npm test` | Run the Vitest test suite once (`npm run test:watch` to watch) |

## How it works

`POST /api/improve` is the only server route that talks to the AI:

1. **Rate limit**: 10 requests per minute per IP (in memory).
2. **Validation**: the body is checked with Zod (`ImproveRequestSchema`); prompts are limited to 4,000 characters, and errors come back as friendly messages.
3. **Who gets the AI** (`src/lib/improve-for-visitor.ts`): with accounts on, one trial prompt is claimed in the database before the AI is called, and given back if the AI fails.
4. **Improve**: with no API key, the built-in rule-based improver runs. Otherwise Claude is asked for structured JSON output. If a request is declined for safety reasons, the API's server-side fallback retries on a suitable model where the chosen model supports it. If the AI is unavailable, it falls back to the built-in improver.
5. **Safe parsing**: the reply is parsed and validated with Zod; scores are clamped and lists trimmed. Malformed output is retried once, then the built-in improver takes over.

Every response has the shape `{ ok: true, result, notice? } | { ok: false, error: { code, message } }`.

## Project structure

```
src/
  app/                     Pages, API route, metadata files (OG image, robots, sitemap, icon)
    api/improve/route.ts   The improver endpoint
  components/
    ui/                    Buttons, cards, form fields, alerts, skeletons, copy button
    layout/                Header, footer, theme toggle
    improver/              Improver form, result panel, scores, follow-ups, useImprove hook
    builder/               Wizard, step panel, live preview
    templates/             Template library and cards
    history/               My Prompts list, save button, dialog, browser and account stores
    account/               Sign-in, account page, trial counter and notices
  config/site.ts           App name, tagline, nav
  config/trial.ts          Number of free AI prompts
  config/metadata.ts       Page titles, descriptions and Open Graph/Twitter tags
  data/
    templates.ts           Template library content
    principles.ts          Learn page content
  lib/
    ai/system-prompt.ts    The improver's system prompt (tweak this!)
    ai/improve.ts          Calls Claude, retries, maps errors
    ai/parse-output.ts     Validates and normalises the model's JSON
    ai/user-message.ts     Builds the message sent to the model
    ai/config.ts           Reads and validates AI env vars
    account/               Session, trial counter, account API helpers
    supabase/              Supabase settings and clients (server only)
    improve-for-visitor.ts Decides who gets the AI
    builder.ts             Builder steps and assemblePrompt()
    schemas.ts             Zod schemas for API requests and responses
    rate-limit.ts          In-memory rate limiter
    saved-prompts.ts       Saved-prompt data helpers
    templates.ts           Template search/filter helpers
supabase/schema.sql        Database tables, access rules and trial counter
tests/                     Vitest tests
```

## Customising

### Rename the app

Edit `name`, `tagline` and `description` in `src/config/site.ts`.

### Tweak the improver

Edit `src/lib/ai/system-prompt.ts`. If you add or rename fields in the JSON the model returns, update `ModelOutputSchema` in `src/lib/ai/parse-output.ts` and `ImproveResultSchema` in `src/lib/schemas.ts` to match.

### Add a template

Open `src/data/templates.ts` and add an entry to `TEMPLATES`:

```ts
{
  id: "thank-you-note",                 // unique, lowercase-with-dashes (used in URLs)
  title: "Thank-you note",
  description: "A warm, specific thank-you message.",
  category: "writing",                  // one of TEMPLATE_CATEGORIES
  fields: {
    role: "a thoughtful friend who writes heartfelt notes",
    task: "Write a thank-you note to [PERSON] for [WHAT THEY DID].", // required
    context: "Our relationship: [RELATIONSHIP].",
    format: "3–4 sentences.",
    constraints: "Warm and specific. No clichés.",
  },
},
```

The copyable prompt is assembled from `fields` automatically. Put the parts people should fill in in `[CAPITALS]`; they get highlighted. To add a category, add it to `TEMPLATE_CATEGORIES`. Run `npm test` afterwards: tests check ids are unique and every template has a task and at least one placeholder.

### Edit the Learn page

Edit `src/data/principles.ts`.

### Change colours

The "ember and ink" palette lives in CSS variables at the top of `src/app/globals.css` (light and dark). There is one accent colour: change `--accent` and its related variables. Fonts (Instrument Serif for headings, Hanken Grotesk for text, JetBrains Mono for prompts) are set in `src/app/layout.tsx`.

## Deploying to Vercel

1. Push the project to GitHub, GitLab or Bitbucket.
2. In Vercel, choose **Add New → Project** and import the repository. The Next.js defaults are correct; no build settings need changing.
3. Optional: under **Environment Variables**, add `ANTHROPIC_API_KEY` for AI mode (and optionally `ANTHROPIC_MODEL`, `ANTHROPIC_EFFORT`), and `NEXT_PUBLIC_SITE_URL` set to your production URL, e.g. `https://promptforge.vercel.app`.
4. Deploy. Later pushes to your main branch redeploy automatically.

Or from the command line: `npm i -g vercel`, then `vercel` (preview) and `vercel --prod`, adding the variables with `vercel env add`.

**Note on rate limiting:** the built-in limiter keeps counts in memory, so on Vercel each server instance counts separately, and counts reset when an instance restarts. That's fine for an MVP. For a strict global limit, replace the internals of `src/lib/rate-limit.ts` with a shared store such as Upstash Redis; the `check()` interface can stay the same.

## Extending later

- **Payments**: not built. The `upgrade_interest` table records who asked for more prompts, and `claim_ai_prompt` in `supabase/schema.sql` is where a paid allowance would go.
- **Translations**: user-facing option labels live in `src/lib/options.ts`, `src/data/*` and `src/config/site.ts`.

## Testing

```bash
npm test
```

Tests cover request validation, model-output parsing (including malformed output), the rate limiter, the message sent to the model, prompt assembly, template data and search, saved-prompt helpers, who gets the AI, and the database rules (run on an in-memory Postgres).
