import { cn } from "@/lib/cn";

function ScoreBar({ label, score, highlight }: { label: string; score: number; highlight?: boolean }) {
  return (
    <div>
      <div className="mb-1 flex items-baseline justify-between text-sm">
        <span className="text-muted">{label}</span>
        <span className="font-semibold tabular-nums">{score}/10</span>
      </div>
      <div className="h-2.5 overflow-hidden rounded-full bg-surface-muted" aria-hidden="true">
        <div className={cn("h-full rounded-full", highlight ? "bg-accent" : "bg-muted/50")} style={{ width: `${score * 10}%` }} />
      </div>
    </div>
  );
}

export function ScoreCompare({ original, improved }: { original: number; improved: number }) {
  const diff = improved - original;
  return (
    <section aria-labelledby="clarity-heading">
      <h3 id="clarity-heading" className="text-sm font-semibold">
        Clarity score
      </h3>
      <p className="sr-only">
        Original prompt scored {original} out of 10. Improved prompt scored {improved} out of 10.
      </p>
      <div className="mt-3 space-y-3">
        <ScoreBar label="Your prompt" score={original} />
        <ScoreBar label="Improved" score={improved} highlight />
      </div>
      {diff > 0 && <p className="mt-3 text-sm text-success">+{diff} points clearer</p>}
    </section>
  );
}
