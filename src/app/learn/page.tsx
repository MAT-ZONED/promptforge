import type { Metadata } from "next";
import { pageMetadata } from "@/config/metadata";
import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import { PRINCIPLES } from "@/data/principles";

const description = "The six principles of writing good AI prompts, each with a weak vs. strong example.";

export const metadata: Metadata = pageMetadata({ title: "Learn Prompting", description, path: "/learn" });

export default function LearnPage() {
  return (
    <>
      <PageHeader eyebrow="Learn · six habits" title={<>Learn to <em>prompt</em> well</>} description="Six simple habits that get you much better answers from any AI. Each takes seconds to apply." />

      <nav aria-labelledby="learn-toc" className="mb-10">
        <h2 id="learn-toc" className="sr-only">
          On this page
        </h2>
        <ol className="flex flex-wrap gap-2">
          {PRINCIPLES.map((p, i) => (
            <li key={p.id}>
              <a
                href={`#${p.id}`}
                className="inline-flex rounded-full border border-border bg-surface px-3 py-1.5 text-sm font-medium text-muted hover:border-accent hover:text-text"
              >
                {i + 1}. {p.title}
              </a>
            </li>
          ))}
        </ol>
      </nav>

      <ol className="space-y-8">
        {PRINCIPLES.map((p, i) => (
          <li key={p.id} id={p.id} className="scroll-mt-24">
            <Card>
              <article aria-labelledby={`${p.id}-heading`}>
                <div className="flex items-start gap-4">
                  <span aria-hidden="true" className="w-14 shrink-0 font-display text-5xl leading-[0.85] text-accent">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <div>
                    <h2 id={`${p.id}-heading`} className="font-display text-3xl tracking-tight">
                      {p.title}
                    </h2>
                    <p className="mt-1 text-muted">{p.summary}</p>
                  </div>
                </div>

                <p className="mt-5 text-[1.05rem] leading-relaxed">{p.why}</p>

                <div className="mt-5 grid gap-4 md:grid-cols-2">
                  <figure className="rounded-xl border border-danger/30 bg-danger-soft p-4">
                    <figcaption className="eyebrow text-danger">✗ Weak</figcaption>
                    <blockquote className="mt-2.5 font-display text-xl leading-snug">“{p.weak}”</blockquote>
                  </figure>
                  <figure className="rounded-xl border border-success/30 bg-success-soft p-4">
                    <figcaption className="eyebrow text-success">✓ Strong</figcaption>
                    <blockquote className="mt-2.5 font-display text-xl leading-snug">“{p.strong}”</blockquote>
                  </figure>
                </div>

                <p className="mt-4 text-sm text-muted">
                  <strong className="font-semibold text-text">Tip:</strong> {p.tip}
                </p>
              </article>
            </Card>
          </li>
        ))}
      </ol>

      <Card className="ember-glow mt-12 py-12 text-center sm:py-14">
        <h2 className="font-display text-5xl tracking-tight">Ready to <em className="text-accent">try it?</em></h2>
        <p className="mx-auto mt-2 max-w-md text-muted">Paste a prompt and we&apos;ll apply these habits for you, or build one step by step.</p>
        <div className="mt-5 flex flex-wrap justify-center gap-2">
          <ButtonLink href="/">Improve a prompt</ButtonLink>
          <ButtonLink href="/builder" variant="secondary">
            Open the Builder
          </ButtonLink>
        </div>
      </Card>
    </>
  );
}
