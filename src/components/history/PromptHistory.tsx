"use client";

import { useState } from "react";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Alert, EmptyState, Skeleton } from "@/components/ui/Feedback";
import { Input } from "@/components/ui/Field";
import { cn } from "@/lib/cn";
import { collectTags } from "@/lib/saved-prompts";
import { useSavedPrompts } from "./prompt-store";
import { SavedPromptCard } from "./SavedPromptCard";

export function PromptHistory() {
  const prompts = useSavedPrompts();
  const [query, setQuery] = useState("");
  const [tag, setTag] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (prompts === null) {
    return (
      <div className="space-y-4" role="status" aria-label="Loading your saved prompts">
        <Skeleton className="h-28 w-full" />
        <Skeleton className="h-28 w-full" />
      </div>
    );
  }

  if (prompts.length === 0) {
    return (
      <EmptyState
        title="No saved prompts yet"
        action={
          <div className="flex flex-wrap justify-center gap-2">
            <ButtonLink href="/">Improve a prompt</ButtonLink>
            <ButtonLink href="/templates" variant="secondary">
              Browse templates
            </ButtonLink>
          </div>
        }
      >
        When you improve or build a prompt, press <strong>Save</strong> and it will appear here.
      </EmptyState>
    );
  }

  const tags = collectTags(prompts);
  const activeTag = tag && tags.some((t) => t.toLowerCase() === tag.toLowerCase()) ? tag : null;
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const visible = prompts.filter(
    (p) =>
      (!activeTag || p.tags.some((t) => t.toLowerCase() === activeTag.toLowerCase())) &&
      words.every((w) => `${p.title} ${p.prompt} ${p.tags.join(" ")}`.toLowerCase().includes(w)),
  );

  return (
    <div className="space-y-6">
      {error && (
        <Alert tone="error" title="Something went wrong">
          {error}
        </Alert>
      )}

      <div className="space-y-4">
        <div className="max-w-md">
          <label htmlFor="history-search" className="sr-only">
            Search saved prompts
          </label>
          <Input id="history-search" type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search your prompts" />
        </div>
        {tags.length > 0 && (
          <div role="group" aria-label="Filter by tag" className="flex flex-wrap gap-2">
            {[null, ...tags].map((t) => {
              const active = t === activeTag;
              return (
                <button
                  key={t ?? "__all"}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setTag(t)}
                  className={cn(
                    "rounded-full border px-3 py-1 text-sm font-medium transition-colors",
                    active ? "border-accent bg-accent text-accent-fg" : "border-border bg-surface text-muted hover:border-accent hover:text-text",
                  )}
                >
                  {t ?? "All"}
                </button>
              );
            })}
          </div>
        )}
      </div>

      <p role="status" className="text-sm text-muted">
        {visible.length === prompts.length
          ? `${prompts.length} saved ${prompts.length === 1 ? "prompt" : "prompts"}`
          : `Showing ${visible.length} of ${prompts.length}`}
        . Saved in this browser only.
      </p>

      {visible.length > 0 ? (
        <ul className="space-y-4">
          {visible.map((p) => (
            <li key={p.id}>
              <SavedPromptCard item={p} onError={setError} />
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState
          title="Nothing matches"
          action={
            <Button
              variant="secondary"
              onClick={() => {
                setQuery("");
                setTag(null);
              }}
            >
              Clear search and filters
            </Button>
          }
        />
      )}
    </div>
  );
}
