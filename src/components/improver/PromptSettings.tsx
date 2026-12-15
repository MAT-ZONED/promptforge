"use client";

import { SelectField } from "@/components/ui/Field";
import { cn } from "@/lib/cn";
import { GOALS, LENGTHS, TARGET_AIS, TONES, type Goal, type Length, type TargetAI, type Tone } from "@/lib/options";

export interface PromptSettingsValue {
  targetAI: TargetAI | "";
  goal: Goal | "";
  tone: Tone | "";
  length: Length | "";
}

export const EMPTY_SETTINGS: PromptSettingsValue = { targetAI: "", goal: "", tone: "", length: "" };

/** Converts "" (no choice) to undefined so the API request only carries real choices. */
export function settingsToRequest(s: PromptSettingsValue) {
  return {
    targetAI: s.targetAI || undefined,
    goal: s.goal || undefined,
    tone: s.tone || undefined,
    length: s.length || undefined,
  };
}

export function PromptSettings({
  value,
  onChange,
  idPrefix,
  layout = "wide",
}: {
  value: PromptSettingsValue;
  onChange: (next: PromptSettingsValue) => void;
  idPrefix: string;
  /** "narrow" keeps two columns max, for sidebars. */
  layout?: "wide" | "narrow";
}) {
  const set = <K extends keyof PromptSettingsValue>(key: K) => (v: PromptSettingsValue[K]) => onChange({ ...value, [key]: v });

  return (
    <fieldset className={cn("grid grid-cols-2 gap-x-3 gap-y-4 sm:gap-x-4", layout === "wide" && "lg:grid-cols-4")}>
      <legend className="sr-only">Optional settings</legend>
      <SelectField id={`${idPrefix}-ai`} label="Which AI?" value={value.targetAI} options={TARGET_AIS} onValueChange={set("targetAI")} />
      <SelectField id={`${idPrefix}-goal`} label="Goal" value={value.goal} options={GOALS} onValueChange={set("goal")} />
      <SelectField id={`${idPrefix}-tone`} label="Tone" value={value.tone} options={TONES} onValueChange={set("tone")} />
      <SelectField id={`${idPrefix}-length`} label="Answer length" value={value.length} options={LENGTHS} onValueChange={set("length")} />
    </fieldset>
  );
}
