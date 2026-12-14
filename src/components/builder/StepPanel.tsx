"use client";

import type { Ref } from "react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Textarea } from "@/components/ui/Field";
import { BUILDER_STEPS, type BuilderStep } from "@/lib/builder";

interface StepPanelProps {
  step: BuilderStep;
  index: number;
  value: string;
  onChange: (value: string) => void;
  onBack: () => void;
  onNext: () => void;
  headingRef?: Ref<HTMLHeadingElement>;
}

/** One wizard step: plain-English explanation, an example, and the input. */
export function StepPanel({ step, index, value, onChange, onBack, onNext, headingRef }: StepPanelProps) {
  const inputId = `builder-${step.field}`;
  const isLast = index === BUILDER_STEPS.length - 1;

  return (
    <Card>
      <p className="text-sm font-medium text-accent">
        Step {index + 1} of {BUILDER_STEPS.length}
        {step.optional && <span className="text-muted"> · optional</span>}
      </p>
      <h2 ref={headingRef} tabIndex={-1} className="mt-1 text-xl font-semibold tracking-tight">
        {step.question}
      </h2>
      <p className="mt-2 text-muted">{step.explanation}</p>

      <div className="mt-4 rounded-xl border border-border bg-surface-muted p-4 text-sm">
        <p className="font-medium">Example</p>
        <p className="mt-1 text-muted">{step.example}</p>
        <Button size="sm" variant="ghost" className="-ml-3 mt-2" onClick={() => onChange(step.example)}>
          Use this example
        </Button>
      </div>

      <label htmlFor={inputId} className="mt-5 mb-1.5 block text-sm font-medium">
        Your {step.title.toLowerCase()}
      </label>
      <Textarea
        id={inputId}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={step.placeholder}
        rows={4}
        className="min-h-28"
      />

      <div className="mt-5 flex items-center justify-between gap-3">
        <Button variant="secondary" onClick={onBack} disabled={index === 0}>
          ← Back
        </Button>
        {!isLast && (
          <Button onClick={onNext}>
            {value.trim() || !step.optional ? "Next" : "Skip"} →
          </Button>
        )}
      </div>
    </Card>
  );
}
