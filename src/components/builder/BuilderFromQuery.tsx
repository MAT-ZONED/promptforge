"use client";

import { useSearchParams } from "next/navigation";
import { Card } from "@/components/ui/Card";
import { Skeleton } from "@/components/ui/Feedback";
import { getTemplate } from "@/lib/templates";
import { Builder } from "./Builder";

/** Reads ?template=<id> and opens the Builder pre-filled with that template. */
export function BuilderFromQuery() {
  const id = useSearchParams().get("template");
  const template = getTemplate(id);

  return (
    <Builder
      // A new key resets the Builder's state when the template changes.
      key={template?.id ?? "blank"}
      initialFields={template?.fields}
      notice={
        template
          ? { tone: "info", text: `Started from the "${template.title}" template. Replace the [PLACEHOLDERS] with your own details.` }
          : id
            ? { tone: "error", text: "We couldn't find that template, so you're starting from a blank prompt." }
            : undefined
      }
    />
  );
}

export function BuilderSkeleton() {
  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]" aria-hidden="true">
      <div className="space-y-4">
        <Skeleton className="h-9 w-full" />
        <Card className="space-y-4">
          <Skeleton className="h-6 w-2/3" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-28 w-full" />
        </Card>
      </div>
      <Card className="space-y-4">
        <Skeleton className="h-6 w-32" />
        <Skeleton className="h-40 w-full" />
        <Skeleton className="h-10 w-full" />
      </Card>
    </div>
  );
}
