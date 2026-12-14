"use client";

import { useDeferredValue, useState } from "react";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/Feedback";
import { Input } from "@/components/ui/Field";
import { TEMPLATE_CATEGORIES, TEMPLATES, type TemplateCategory } from "@/data/templates";
import { cn } from "@/lib/cn";
import { filterTemplates } from "@/lib/templates";
import { TemplateCard } from "./TemplateCard";

type CategoryFilter = TemplateCategory | "all";

const FILTERS: ReadonlyArray<{ value: CategoryFilter; label: string }> = [{ value: "all", label: "All" }, ...TEMPLATE_CATEGORIES];

export function TemplateLibrary() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<CategoryFilter>("all");
  const deferredQuery = useDeferredValue(query);

  const results = filterTemplates(TEMPLATES, { query: deferredQuery, category });
  const filtered = query !== "" || category !== "all";

  function clear() {
    setQuery("");
    setCategory("all");
  }

  return (
    <div className="space-y-6">
      <div className="space-y-4">
        <div className="max-w-md">
          <label htmlFor="template-search" className="sr-only">
            Search templates
          </label>
          <Input
            id="template-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search templates, e.g. email, quiz, code"
            autoComplete="off"
          />
        </div>

        <div role="group" aria-label="Filter by category" className="flex flex-wrap gap-2">
          {FILTERS.map((f) => {
            const active = f.value === category;
            return (
              <button
                key={f.value}
                type="button"
                aria-pressed={active}
                onClick={() => setCategory(f.value)}
                className={cn(
                  "rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors",
                  active ? "border-accent bg-accent text-accent-fg" : "border-border bg-surface text-muted hover:border-accent hover:text-text",
                )}
              >
                {f.label}
              </button>
            );
          })}
        </div>
      </div>

      <p role="status" className="text-sm text-muted">
        {results.length === 1 ? "1 template" : `${results.length} templates`}
        {filtered && " found"}
      </p>

      {results.length > 0 ? (
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {results.map((t) => (
            <li key={t.id} className="flex">
              <TemplateCard template={t} />
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState
          title="No templates match"
          action={
            <Button variant="secondary" onClick={clear}>
              Clear search and filters
            </Button>
          }
        >
          Try a different word, or build your own prompt in the Builder.
        </EmptyState>
      )}
    </div>
  );
}
