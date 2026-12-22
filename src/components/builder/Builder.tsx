"use client";

import { useRef, useState } from "react";
import { EMPTY_SETTINGS, settingsToRequest, type PromptSettingsValue } from "@/components/improver/PromptSettings";
import { SaveButton } from "@/components/history/SaveButton";
import { ResultPanel, ResultSkeleton } from "@/components/improver/ResultPanel";
import { useImprove } from "@/components/improver/useImprove";
import { Alert } from "@/components/ui/Feedback";
import { BUILDER_STEPS, EMPTY_FIELDS, assemblePrompt, type BuilderFields } from "@/lib/builder";
import { cn } from "@/lib/cn";
import type { FollowUpAnswer } from "@/lib/schemas";
import { LivePreview } from "./LivePreview";
import { StepNav } from "./StepNav";
import { StepPanel } from "./StepPanel";

interface BuilderProps {
  initialFields?: Partial<BuilderFields>;
  /** Message shown above the wizard, e.g. which template it started from. */
  notice?: { tone: "info" | "error"; text: string };
}

export function Builder({ initialFields, notice }: BuilderProps) {
  const [fields, setFields] = useState<BuilderFields>({ ...EMPTY_FIELDS, ...initialFields });
  const [stepIndex, setStepIndex] = useState(0);
  const [settings, setSettings] = useState<PromptSettingsValue>(EMPTY_SETTINGS);
  /** The assembled prompt that was polished, reused by "Improve again". */
  const [polishedFrom, setPolishedFrom] = useState("");
  const headingRef = useRef<HTMLHeadingElement>(null);
  const { state, improve } = useImprove();

  const step = BUILDER_STEPS[stepIndex];
  const prompt = assemblePrompt(fields);
  const loading = state.status === "loading";
  const result = state.status === "success" ? state.result : state.status !== "idle" ? state.previous : undefined;

  function goTo(index: number) {
    setStepIndex(Math.min(Math.max(index, 0), BUILDER_STEPS.length - 1));
    // Move focus to the new step's heading after it renders, for keyboard and screen-reader users.
    requestAnimationFrame(() => headingRef.current?.focus());
  }

  function polish() {
    setPolishedFrom(prompt);
    void improve({ prompt, ...settingsToRequest(settings) });
  }

  function improveAgain(answers: FollowUpAnswer[]) {
    if (!result) return;
    void improve({
      prompt: polishedFrom,
      ...settingsToRequest(settings),
      previousImproved: result.improvedPrompt,
      followUpAnswers: answers.length ? answers : undefined,
    });
  }

  function clear() {
    if (!window.confirm("Clear all steps and start over?")) return;
    setFields(EMPTY_FIELDS);
    goTo(0);
  }

  return (
    <div className="space-y-10">
      <div className="grid gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:items-start">
        <div className="min-w-0 space-y-4">
          {notice && <Alert tone={notice.tone}>{notice.text}</Alert>}
          <StepNav current={stepIndex} fields={fields} onSelect={goTo} />
          <StepPanel
            key={step.field}
            step={step}
            index={stepIndex}
            value={fields[step.field]}
            onChange={(value) => setFields((f) => ({ ...f, [step.field]: value }))}
            onBack={() => goTo(stepIndex - 1)}
            onNext={() => goTo(stepIndex + 1)}
            headingRef={headingRef}
          />
        </div>
        <LivePreview
          prompt={prompt}
          titleFrom={fields.task}
          hasTask={fields.task.trim().length > 0}
          settings={settings}
          onSettingsChange={setSettings}
          polishing={loading}
          onPolish={polish}
          onClear={clear}
        />
      </div>

      {state.status !== "idle" && (
        <section aria-label="Polished prompt" aria-live="polite">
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
                actions={<SaveButton prompt={result.improvedPrompt} source="builder" titleFrom={fields.task} />}
              />
            </div>
          )}
        </section>
      )}
    </div>
  );
}
