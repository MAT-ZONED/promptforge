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
import { ResultPanel, ResultSkeleton } from "./ResultPanel";
import { useImprove } from "./useImprove";

const EXAMPLES = [
  "write a blog post about remote work",
  "help me with my resume",
  "explain machine learning",
] as const;

export function Improver() {
  const [prompt, setPrompt] = useState("");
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
    setSubmittedPrompt(prompt);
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
      <Card>
        <form onSubmit={submit} noValidate className="space-y-5">
          <div>
            <Label htmlFor="prompt-input" className="text-base">
              Paste your rough prompt or describe what you want
            </Label>
            <Textarea
              id="prompt-input"
              value={prompt}
              onChange={(e) => {
                setPrompt(e.target.value);
                if (inputError) setInputError(null);
              }}
              onKeyDown={onKeyDown}
              rows={6}
              placeholder="e.g. write an email to my landlord about the broken heater"
              aria-invalid={Boolean(inputError) || tooLong}
              aria-describedby="prompt-hint prompt-count"
              className="min-h-40 text-base"
            />
            <div className="mt-1.5 flex flex-wrap items-start justify-between gap-2">
              <Hint id="prompt-hint" className="mt-0">
                Messy is fine. Press Ctrl+Enter to submit.
              </Hint>
              <p id="prompt-count" className={cn("text-sm tabular-nums", tooLong ? "font-medium text-danger" : "text-muted")}>
                {prompt.length.toLocaleString("en-US")} / {LIMITS.promptMaxChars.toLocaleString("en-US")}
              </p>
            </div>
            {inputError && (
              <p role="alert" className="mt-1 text-sm font-medium text-danger">
                {inputError}
              </p>
            )}
          </div>

          {!prompt && (
            <div className="flex flex-wrap items-center gap-2 text-sm">
              <span className="text-muted">Try:</span>
              {EXAMPLES.map((ex) => (
                <button
                  key={ex}
                  type="button"
                  onClick={() => setPrompt(ex)}
                  className="rounded-full border border-border px-3 py-1 text-muted hover:border-accent hover:text-text"
                >
                  {ex}
                </button>
              ))}
            </div>
          )}

          <PromptSettings idPrefix="improve" value={settings} onChange={setSettings} />

          <div className="flex justify-end">
            <Button type="submit" size="lg" disabled={loading} className="w-full sm:w-auto">
              {loading && <Spinner />}
              {loading ? "Improving…" : "Improve my prompt"}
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
