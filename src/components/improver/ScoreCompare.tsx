import { cn } from "@/lib/cn";

function ScoreBar({ label, score, highlight }: { label: string; score: number; highlight?: boolean }) {
  return (
    <div className="flex items-center gap-3 text-xs">
      <span className="w-20 shrink-0 text-muted">{label}</span>
      {/* Ten segments read more precisely than one bar */}
      <div className="flex flex-1 gap-1" aria-hidden="true">
        {Array.from({ length: 10 }, (_, i) => (
          <span
            key={i}
            className={cn("h-2 flex-1 rounded-full", i < score ? (highlight ? "bg-accent" : "bg-ink/35") : "bg-surface-muted")}
          />
        ))}
      </div>
    </div>
  );
}

export function ScoreCompare({ original, improved }: { original: number; improved: number }) {
  const diff = improved - original;
  return (
    <section aria-labelledby="clarity-heading">
      <h3 id="clarity-heading" className="eyebrow text-muted">
        Clarity score
      </h3>
      <p className="sr-only">
        Original prompt scored {original} out of 10. Improved prompt scored {improved} out of 10.
      </p>
      <div aria-hidden="true" className="mt-3 flex items-baseline gap-3 font-display tracking-tight">
        <span className="text-4xl text-muted line-through decoration-1">{original}</span>
        <span className="text-2xl text-muted">→</span>
        <span className="text-7xl leading-none text-accent">{improved}</span>
        <span className="text-xl text-muted">/10</span>
      </div>
      <div className="mt-5 space-y-2.5">
        <ScoreBar label="Your prompt" score={original} />
        <ScoreBar label="Improved" score={improved} highlight />
      </div>
      {diff > 0 && (
        <p className="mt-4 inline-flex rounded-full bg-success-soft px-2.5 py-1 text-xs font-medium text-success">+{diff} points clearer</p>
      )}
    </section>
  );
}
