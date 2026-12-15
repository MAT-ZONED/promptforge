"use client";

import { useId, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { Spinner } from "@/components/ui/Feedback";
import { Hint, Textarea } from "@/components/ui/Field";
import { LIMITS, type FollowUpAnswer } from "@/lib/schemas";

interface FollowUpsProps {
  questions: string[];
  loading: boolean;
  onImproveAgain: (answers: FollowUpAnswer[]) => void;
}

/** Follow-up questions with optional answers, plus the "Improve again" button. */
export function FollowUps({ questions, loading, onImproveAgain }: FollowUpsProps) {
  const baseId = useId();
  const [answers, setAnswers] = useState<string[]>(() => questions.map(() => ""));

  function submit(e: FormEvent) {
    e.preventDefault();
    const filled = questions
      .map((question, i) => ({ question, answer: (answers[i] ?? "").trim() }))
      .filter((a) => a.answer.length > 0);
    onImproveAgain(filled);
  }

  const answeredCount = answers.filter((a) => a.trim()).length;

  return (
    <form onSubmit={submit} aria-labelledby={`${baseId}-heading`}>
      <h3 id={`${baseId}-heading`} className="font-display text-2xl tracking-tight">
        Make it even better
      </h3>
      {questions.length > 0 ? (
        <>
          <Hint className="mt-1">Answer any of these (all optional), then improve again.</Hint>
          <ol className="mt-4 space-y-4">
            {questions.map((q, i) => (
              <li key={q}>
                <label htmlFor={`${baseId}-${i}`} className="mb-1.5 block text-sm font-medium">
                  {q}
                </label>
                <Textarea
                  id={`${baseId}-${i}`}
                  value={answers[i] ?? ""}
                  maxLength={LIMITS.answerMaxChars}
                  onChange={(e) => setAnswers((prev) => prev.map((a, j) => (j === i ? e.target.value : a)))}
                  className="min-h-16"
                  rows={2}
                  placeholder="Your answer"
                />
              </li>
            ))}
          </ol>
        </>
      ) : (
        <Hint className="mt-1">No open questions. You can still ask for another version.</Hint>
      )}
      <Button type="submit" variant="secondary" className="mt-4" disabled={loading}>
        {loading && <Spinner />}
        {loading ? "Improving…" : answeredCount > 0 ? "Improve again with my answers" : "Improve again"}
      </Button>
    </form>
  );
}
