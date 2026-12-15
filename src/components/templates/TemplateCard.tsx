import { ButtonLink } from "@/components/ui/Button";
import { CopyButton } from "@/components/ui/CopyButton";
import { Badge } from "@/components/ui/Feedback";
import type { PromptTemplate } from "@/data/templates";
import { categoryLabel, templateBody } from "@/lib/templates";
import { PromptText } from "./PromptText";

export function TemplateCard({ template }: { template: PromptTemplate }) {
  const body = templateBody(template);
  const headingId = `template-${template.id}`;

  return (
    <article aria-labelledby={headingId} className="flex w-full flex-col rounded-[1.25rem] border border-border bg-surface p-5 shadow-card transition-[transform,box-shadow,border-color] duration-300 hover:-translate-y-0.5 hover:border-border-strong hover:shadow-lift sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <h2 id={headingId} className="font-display text-[1.6rem] leading-tight tracking-tight">
          {template.title}
        </h2>
        <Badge className="shrink-0">{categoryLabel(template.category)}</Badge>
      </div>
      <p className="mt-1 text-sm text-muted">{template.description}</p>

      <details className="group mt-4 flex-1">
        <summary className="cursor-pointer text-sm font-medium text-accent">
          <span className="group-open:hidden">Preview prompt</span>
          <span className="hidden group-open:inline">Hide prompt</span>
        </summary>
        <PromptText text={body} className="mt-3 max-h-72 overflow-auto rounded-xl border border-border bg-surface-muted p-3 text-xs" />
      </details>

      <div className="mt-4 flex flex-wrap gap-2">
        <ButtonLink href={`/builder?template=${template.id}`} size="sm">
          Use this template<span className="sr-only">: {template.title}</span>
        </ButtonLink>
        <CopyButton text={body} />
      </div>
    </article>
  );
}
