import { cn } from "@/lib/cn";
import { splitPlaceholders } from "@/lib/templates";

/** Prompt text with [PLACEHOLDERS] highlighted so people see what to fill in. */
export function PromptText({ text, className }: { text: string; className?: string }) {
  return (
    <pre className={cn("whitespace-pre-wrap break-words font-mono text-sm leading-relaxed", className)}>
      {splitPlaceholders(text).map((part, i) =>
        part.placeholder ? (
          <mark key={i} className="rounded bg-accent-soft px-0.5 text-accent-soft-fg">
            {part.text}
          </mark>
        ) : (
          part.text
        ),
      )}
    </pre>
  );
}
