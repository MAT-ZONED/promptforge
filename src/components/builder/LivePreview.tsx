"use client";

import { SaveButton } from "@/components/history/SaveButton";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { CopyButton } from "@/components/ui/CopyButton";
import { Spinner } from "@/components/ui/Feedback";
import { Hint } from "@/components/ui/Field";
import { PromptSettings, type PromptSettingsValue } from "@/components/improver/PromptSettings";
import { PromptText } from "@/components/templates/PromptText";
import { LIMITS } from "@/lib/schemas";

interface LivePreviewProps {
  prompt: string;
  /** Used to suggest a title when saving. */
  titleFrom: string;
  hasTask: boolean;
  settings: PromptSettingsValue;
  onSettingsChange: (value: PromptSettingsValue) => void;
  polishing: boolean;
  onPolish: () => void;
  onClear: () => void;
}

export function LivePreview({ prompt, titleFrom, hasTask, settings, onSettingsChange, polishing, onPolish, onClear }: LivePreviewProps) {
  const tooLong = prompt.length > LIMITS.promptMaxChars;
  const polishBlocker = !hasTask
    ? "Fill in the Task step to polish with AI."
    : tooLong
      ? `Polishing works up to ${LIMITS.promptMaxChars.toLocaleString("en-US")} characters. Shorten your prompt a little.`
      : null;

  return (
    <Card className="lg:sticky lg:top-24">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg font-semibold tracking-tight">Live preview</h2>
        <div className="flex flex-wrap gap-2">
          <SaveButton prompt={prompt} source="builder" titleFrom={titleFrom} />
          <CopyButton text={prompt} />
        </div>
      </div>

      {/* Not a live region on purpose: announcing the whole prompt on every keystroke would be noisy. */}
      <div className="mt-4">
        {prompt ? (
          <PromptText text={prompt} className="max-h-96 overflow-auto rounded-xl border border-border bg-surface-muted p-4" />
        ) : (
          <p className="rounded-xl border border-dashed border-border p-6 text-center text-sm text-muted">
            Your prompt will appear here as you fill in the steps.
          </p>
        )}
      </div>
      <p className="mt-2 text-right text-sm tabular-nums text-muted">{prompt.length.toLocaleString("en-US")} characters</p>

      <details className="mt-4 rounded-xl border border-border p-4">
        <summary className="cursor-pointer text-sm font-medium">Polish settings (optional)</summary>
        <div className="mt-4">
          <PromptSettings idPrefix="builder" value={settings} onChange={onSettingsChange} layout="narrow" />
        </div>
      </details>

      <div className="mt-4 flex flex-col gap-2 sm:flex-row">
        <Button onClick={onPolish} disabled={polishing || Boolean(polishBlocker)} className="flex-1" aria-describedby={polishBlocker ? "polish-blocker" : undefined}>
          {polishing && <Spinner />}
          {polishing ? "Polishing…" : "✦ Polish with AI"}
        </Button>
        <Button variant="ghost" onClick={onClear} disabled={!prompt}>
          Start over
        </Button>
      </div>
      {polishBlocker && <Hint id="polish-blocker">{polishBlocker}</Hint>}
    </Card>
  );
}
