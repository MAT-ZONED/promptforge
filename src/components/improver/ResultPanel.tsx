"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { ImproveNoticeAlert } from "@/components/account/ImproveNoticeAlert";
import { Card } from "@/components/ui/Card";
import { CopyButton } from "@/components/ui/CopyButton";
import { PromptText } from "@/components/templates/PromptText";
import { Skeleton } from "@/components/ui/Feedback";
import type { FollowUpAnswer, ImproveNotice, ImproveResult } from "@/lib/schemas";
import { FollowUps } from "./FollowUps";
import { ScoreCompare } from "./ScoreCompare";

interface ResultPanelProps {
  result: ImproveResult;
  notice?: ImproveNotice;
  loading: boolean;
  onImproveAgain: (answers: FollowUpAnswer[]) => void;
  /** Extra actions next to Copy, e.g. "Save". */
  actions?: ReactNode;
}

export function ResultPanel({ result, notice, loading, onImproveAgain, actions }: ResultPanelProps) {
  const headingRef = useRef<HTMLHeadingElement>(null);

  // Move focus to the new result so keyboard and screen-reader users land on it.
  useEffect(() => {
    headingRef.current?.focus();
  }, [result]);

  return (
    <div className="grid animate-rise items-start gap-6 lg:grid-cols-[minmax(0,1fr)_21rem]" aria-busy={loading}>
      <Card className="min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 ref={headingRef} tabIndex={-1} className="font-display text-3xl tracking-tight">
            Your improved prompt
          </h2>
          <div className="flex flex-wrap gap-2">
            {actions}
            <CopyButton text={result.improvedPrompt} variant="primary" />
          </div>
        </div>
        {notice && (
          <div className="mt-4">
            <ImproveNoticeAlert notice={notice} />
          </div>
        )}
        {result.mode === "basic" && (
          <p className="mt-3 text-sm leading-relaxed text-muted">
            Improved with built-in rules (no AI). Replace the highlighted [PLACEHOLDERS] with your details, or answer the questions to fill them in.
          </p>
        )}
        <PromptText
          text={result.improvedPrompt}
          className="mt-5 max-h-[32rem] overflow-auto rounded-xl border border-border border-l-accent border-l-[3px] bg-surface-muted/60 p-5 text-[0.84rem]"
        />

        <section aria-labelledby="changes-heading" className="mt-8 border-t border-border pt-6">
          <h3 id="changes-heading" className="eyebrow text-muted">
            What I changed and why
          </h3>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {result.changes.map((c) => (
              <li key={c.change} className="flex gap-3 rounded-xl border border-border/80 bg-bg/40 p-3.5 text-sm">
                <span aria-hidden="true" className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-accent-soft text-[0.65rem] text-accent-soft-fg">
                  ✓
                </span>
                <span className="leading-relaxed">
                  <span className="font-medium">{c.change}</span>
                  <span className="block text-muted">{c.why}</span>
                </span>
              </li>
            ))}
          </ul>
        </section>
      </Card>

      <div className="space-y-6">
        <Card>
          <ScoreCompare original={result.scores.original} improved={result.scores.improved} />
        </Card>
        <Card>
          {/* key resets the answers whenever a new set of questions arrives */}
          <FollowUps key={result.followUpQuestions.join("|")} questions={result.followUpQuestions} loading={loading} onImproveAgain={onImproveAgain} />
        </Card>
      </div>
    </div>
  );
}

export function ResultSkeleton() {
  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]" role="status" aria-label="Improving your prompt">
      <Card className="space-y-4">
        <Skeleton className="h-6 w-48" />
        <Skeleton className="h-48 w-full" />
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="h-4 w-2/3" />
      </Card>
      <div className="space-y-6">
        <Card className="space-y-3">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-2.5 w-full" />
          <Skeleton className="h-2.5 w-full" />
        </Card>
        <Card className="space-y-3">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-16 w-full" />
        </Card>
      </div>
      <span className="sr-only">Improving your prompt…</span>
    </div>
  );
}
