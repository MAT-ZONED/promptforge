/**
 * Site-wide configuration. Rename the app by changing `name` here:
 * every page title, the header, footer and Open Graph tags read from it.
 */
export const siteConfig = {
  name: "PromptForge",
  tagline: "Turn rough ideas into great AI prompts",
  description:
    "Paste a vague idea or a weak prompt and get a clear, well-structured prompt for ChatGPT, Claude, Gemini or any AI, in under a minute.",
  /** Used for absolute Open Graph URLs. Set NEXT_PUBLIC_SITE_URL in production. */
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  /** Shown publicly on the privacy page. */
  contactEmail: "shobankematthew2@gmail.com",
  nav: [
    { href: "/", label: "Improve" },
    { href: "/builder", label: "Builder" },
    { href: "/templates", label: "Templates" },
    { href: "/learn", label: "Learn" },
    { href: "/my-prompts", label: "My Prompts" },
  ],
} as const;
