import { BUILDER_STEPS, type BuilderFields } from "@/lib/builder";
import { cn } from "@/lib/cn";

interface StepNavProps {
  current: number;
  fields: BuilderFields;
  onSelect: (index: number) => void;
}

/** Clickable progress list. Filled steps get a check mark. */
export function StepNav({ current, fields, onSelect }: StepNavProps) {
  return (
    <nav aria-label="Builder steps">
      <ol className="flex gap-2 overflow-x-auto pb-1">
        {BUILDER_STEPS.map((step, i) => {
          const active = i === current;
          const done = fields[step.field].trim().length > 0;
          return (
            <li key={step.field} className="shrink-0">
              <button
                type="button"
                onClick={() => onSelect(i)}
                aria-current={active ? "step" : undefined}
                className={cn(
                  "flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm font-medium transition-colors",
                  active
                    ? "border-ink bg-ink text-ink-fg"
                    : "border-border bg-surface text-muted hover:border-accent hover:text-text",
                )}
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "grid size-5 place-items-center rounded-full text-xs",
                    active ? "bg-accent text-accent-fg" : done ? "bg-accent-soft text-accent-soft-fg" : "bg-surface-muted",
                  )}
                >
                  {done && !active ? "✓" : i + 1}
                </span>
                {step.title}
                {done && <span className="sr-only">(filled in)</span>}
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
