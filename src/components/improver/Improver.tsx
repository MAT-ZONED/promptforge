"use client";

import { useState, type FormEvent, type KeyboardEvent } from "react";
import { SaveButton } from "@/components/history/SaveButton";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Alert, Spinner } from "@/components/ui/Feedback";
import { Hint, Label, Textarea } from "@/components/ui/Field";
import { cn } from "@/lib/cn";
import { LIMITS, type FollowUpAnswer } from "@/lib/schemas";
import { EMPTY_SETTINGS, PromptSettings, settingsToRequest, type PromptSettingsValue } from "./PromptSettings";
import { saveDraft, useDraft } from "./draft-store";
import { ResultPanel, ResultSkeleton } from "./ResultPanel";
import { useImprove } from "./useImprove";

const EXAMPLES = [
  "write a blog post about remote work",
  "help me with my resume",
  "explain machine learning",
] as const;

export function Improver() {
  const draft = useDraft();
  /** `null` until the visitor types, so a prompt from before signing in can be shown again. */
  const [typed, setPrompt] = useState<string | null>(null);
  const prompt = typed ?? draft;
  const [settings, setSettings] = useState<PromptSettingsValue>(EMPTY_SETTINGS);
  const [inputError, setInputError] = useState<string | null>(null);
  /** The prompt the current result was made from, so "Improve again" works even if the box was edited since. */
  const [submittedPrompt, setSubmittedPrompt] = useState("");
  const { state, improve } = useImprove();

  const loading = state.status === "loading";
  const tooLong = prompt.length > LIMITS.promptMaxChars;
  const result = state.status === "success" ? state.result : state.status !== "idle" ? state.previous : undefined;

  function submit(e?: FormEvent) {
    e?.preventDefault();
    if (!prompt.trim()) {
      setInputError("Please type or paste a prompt first.");
      return;
    }
    if (tooLong) {
      setInputError(`Please keep your prompt under ${LIMITS.promptMaxChars.toLocaleString("en-US")} characters.`);
      return;
    }
    setInputError(null);
    setPrompt(prompt);
    setSubmittedPrompt(prompt);
    saveDraft(prompt);
    void improve({ prompt, ...settingsToRequest(settings) });
  }

  function improveAgain(answers: FollowUpAnswer[]) {
    if (!result) return;
    void improve({
      prompt: submittedPrompt,
      ...settingsToRequest(settings),
      previousImproved: result.improvedPrompt,
      followUpAnswers: answers.length ? answers : undefined,
    });
  }

  function onKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) submit();
  }

  return (
    <div className="space-y-8">
      <Card className="overflow-hidden p-0 transition-[border-color,box-shadow] focus-within:border-accent/50 focus-within:shadow-lift sm:p-0">
        <form onSubmit={submit} noValidate>
          <div className="px-5 pt-5 sm:px-7 sm:pt-6">
            <Label htmlFor="prompt-input" className="eyebrow mb-3 text-muted">
              Your rough prompt
            </Label>
            <Textarea
              id="prompt-input"
              value={prompt}
              onChange={(e) => {
                setPrompt(e.target.value);
                if (inputError) setInputError(null);
              }}
              onKeyDown={onKeyDown}
              rows={5}
              placeholder="e.g. write an email to my landlord about the broken heater"
              aria-invalid={Boolean(inputError) || tooLong}
              aria-describedby="prompt-hint prompt-count"
              className="min-h-36 resize-y rounded-none border-0 bg-transparent px-0 text-lg shadow-none hover:border-0 focus-visible:ring-0 sm:text-xl"
            />
            {inputError && (
              <p role="alert" className="mt-1 text-sm font-medium text-danger">
                {inputError}
              </p>
            )}
            {!prompt && (
              <div className="mt-3 flex flex-wrap items-center gap-2 pb-1 text-sm">
                <span className="text-muted">Try</span>
                {EXAMPLES.map((ex) => (
                  <button
                    key={ex}
                    type="button"
                    onClick={() => setPrompt(ex)}
                    className="rounded-full border border-border bg-surface-muted/60 px-3 py-1 text-muted transition-colors hover:border-accent/50 hover:bg-accent-soft hover:text-accent-soft-fg"
                  >
                    {ex}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="mt-5 border-t border-border bg-surface-muted/45 px-5 py-5 sm:px-7">
            <PromptSettings idPrefix="improve" value={settings} onChange={setSettings} />
          </div>

          <div className="flex flex-col-reverse gap-3 border-t border-border px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-7">
            <div className="flex items-center gap-4 text-sm">
              <Hint id="prompt-hint" className="mt-0 hidden sm:block">
                <kbd className="rounded border border-border bg-surface-muted px-1.5 py-0.5 font-mono text-xs">Ctrl</kbd>{" "}
                <kbd className="rounded border border-border bg-surface-muted px-1.5 py-0.5 font-mono text-xs">Enter</kbd> to submit
              </Hint>
              <p id="prompt-count" className={cn("font-mono text-xs tabular-nums", tooLong ? "font-medium text-danger" : "text-muted")}>
                {prompt.length.toLocaleString("en-US")} / {LIMITS.promptMaxChars.toLocaleString("en-US")}
              </p>
            </div>
            <Button type="submit" size="lg" disabled={loading} className="w-full sm:w-auto">
              {loading && <Spinner />}
              {loading ? "Improving…" : "Improve my prompt"}
              {!loading && <span aria-hidden="true">→</span>}
            </Button>
          </div>
        </form>
      </Card>

      <div aria-live="polite">
        {state.status === "error" && (
          <Alert tone="error" title="That didn't work" className="mb-6">
            {state.message}
          </Alert>
        )}
        {loading && !result && <ResultSkeleton />}
        {result && (
          <div className={cn("transition-opacity", loading && "pointer-events-none opacity-60")}>
            <ResultPanel
              result={result}
              notice={state.status === "success" ? state.notice : undefined}
              loading={loading}
              onImproveAgain={improveAgain}
              actions={<SaveButton prompt={result.improvedPrompt} source="improver" titleFrom={submittedPrompt} />}
            />
          </div>
        )}
      </div>
    </div>
  );
}
