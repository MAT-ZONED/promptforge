import Link from "next/link";
import { Improver } from "@/components/improver/Improver";
import { PageHeader } from "@/components/ui/PageHeader";

const STEPS = [
  { n: "01", title: "Paste your idea", text: "A rough sentence is enough. Typos and half-thoughts are fine." },
  { n: "02", title: "Get a sharper prompt", text: "It adds a role, context, format and rules, and shows you what changed." },
  { n: "03", title: "Copy it anywhere", text: "Use it in ChatGPT, Claude, Gemini or any AI, or save it for later." },
] as const;

export default function HomePage() {
  return (
    <>
      <PageHeader
        eyebrow="Prompt improver · free, no sign-up"
        title={
          <>
            Turn rough ideas into <em>prompts that work.</em>
          </>
        }
        description="Paste what you have, even if it's messy. Get back a clear, structured prompt for ChatGPT, Claude, Gemini or any other AI."
      />

      <Improver />

      <section aria-labelledby="how-heading" className="mt-24">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-5">
          <h2 id="how-heading" className="font-display text-4xl tracking-tight">
            How it <em className="text-accent">works</em>
          </h2>
          <p className="text-sm text-muted">
            Prefer to start from scratch?{" "}
            <Link href="/builder" className="font-medium text-text underline decoration-accent/50 underline-offset-4 hover:decoration-accent">
              Try the Builder
            </Link>
          </p>
        </div>
        <ol className="grid gap-px overflow-hidden rounded-b-[1.25rem] bg-border sm:grid-cols-3">
          {STEPS.map((s) => (
            <li key={s.n} className="bg-bg py-7 sm:px-6 sm:first:pl-0">
              <p className="eyebrow text-accent">{s.n}</p>
              <h3 className="mt-3 font-display text-2xl tracking-tight">{s.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{s.text}</p>
            </li>
          ))}
        </ol>
      </section>
    </>
  );
}
