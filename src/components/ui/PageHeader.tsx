import type { ReactNode } from "react";

/**
 * Page title block. Wrap a word of the title in <em> to set it in the ember italic,
 * e.g. title={<>Learn to <em>prompt</em></>}.
 */
export function PageHeader({ eyebrow, title, description }: { eyebrow?: string; title: ReactNode; description?: ReactNode }) {
  return (
    <header className="relative isolate mb-10 max-w-3xl animate-rise">
      <div aria-hidden="true" className="ember-glow pointer-events-none absolute -inset-x-24 -top-24 -z-10 h-72 blur-2xl" />
      {eyebrow && (
        <p className="eyebrow mb-4 flex items-center gap-2 text-muted">
          <span aria-hidden="true" className="size-1.5 rounded-full bg-accent" />
          {eyebrow}
        </p>
      )}
      <h1 className="font-display text-[2.6rem] leading-[1.02] tracking-[-0.015em] text-balance sm:text-6xl [&_em]:text-accent">
        {title}
      </h1>
      {description && <p className="mt-5 max-w-2xl text-lg leading-relaxed text-muted text-pretty">{description}</p>}
    </header>
  );
}
