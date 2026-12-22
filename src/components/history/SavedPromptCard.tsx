"use client";

import { useState } from "react";
import { PromptText } from "@/components/templates/PromptText";
import { Button } from "@/components/ui/Button";
import { CopyButton } from "@/components/ui/CopyButton";
import { Badge } from "@/components/ui/Feedback";
import type { SavedPrompt } from "@/lib/saved-prompts";
import type { accountPrompts } from "./account-prompts";
import { PromptDetailsDialog } from "./PromptDetailsDialog";
import type { promptStore } from "./prompt-store";

const dateFormat = new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" });

interface SavedPromptCardProps {
  item: SavedPrompt;
  /** Where this prompt lives: the browser or the signed-in account. */
  store: typeof promptStore | typeof accountPrompts;
  onError: (message: string | null) => void;
}

export function SavedPromptCard({ item, store, onError }: SavedPromptCardProps) {
  const [editing, setEditing] = useState(false);
  const headingId = `saved-${item.id}`;

  async function remove() {
    if (!window.confirm(`Delete "${item.title}"? This can't be undone.`)) return;
    const result = await store.remove(item.id);
    onError(result.ok ? null : result.message);
  }

  return (
    <article aria-labelledby={headingId} className="rounded-2xl border border-border bg-surface p-5 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 id={headingId} className="break-words font-display text-2xl leading-tight tracking-tight">
            {item.title}
          </h2>
          <p className="mt-0.5 text-sm text-muted">
            <time dateTime={item.createdAt}>{dateFormat.format(new Date(item.createdAt))}</time>
            {" · "}from the {item.source === "improver" ? "Improver" : "Builder"}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <CopyButton text={item.prompt} />
          <Button size="sm" variant="secondary" onClick={() => setEditing(true)}>
            Rename<span className="sr-only"> {item.title}</span>
          </Button>
          <Button size="sm" variant="danger" onClick={remove}>
            Delete<span className="sr-only"> {item.title}</span>
          </Button>
        </div>
      </div>

      {item.tags.length > 0 && (
        <ul aria-label="Tags" className="mt-3 flex flex-wrap gap-1.5">
          {item.tags.map((t) => (
            <li key={t}>
              <Badge>{t}</Badge>
            </li>
          ))}
        </ul>
      )}

      <details className="group mt-4">
        <summary className="cursor-pointer text-sm font-medium text-accent">
          <span className="group-open:hidden">Show prompt</span>
          <span className="hidden group-open:inline">Hide prompt</span>
        </summary>
        <PromptText text={item.prompt} className="mt-3 max-h-96 overflow-auto rounded-xl border border-border bg-surface-muted p-4" />
      </details>

      {editing && (
        <PromptDetailsDialog
          heading="Rename prompt"
          submitLabel="Save changes"
          initialTitle={item.title}
          initialTags={item.tags}
          onSubmit={(title, tags) => store.update(item.id, { title, tags })}
          onClose={() => setEditing(false)}
        />
      )}
    </article>
  );
}
