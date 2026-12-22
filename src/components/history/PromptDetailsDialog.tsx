"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { Hint, Input, Label } from "@/components/ui/Field";
import { TAG_LIMITS, TITLE_MAX_CHARS, parseTags } from "@/lib/saved-prompts";
import type { StoreResult } from "./prompt-store";

interface PromptDetailsDialogProps {
  heading: string;
  submitLabel: string;
  initialTitle: string;
  initialTags: string[];
  onSubmit: (title: string, tags: string[]) => StoreResult | Promise<StoreResult>;
  onClose: () => void;
}

/**
 * Title + tags form in a native <dialog>: the browser handles focus trapping,
 * Escape to close and returning focus to the button that opened it.
 * Render it only while it should be open; it opens itself on mount.
 */
export function PromptDetailsDialog({ heading, submitLabel, initialTitle, initialTags, onSubmit, onClose }: PromptDetailsDialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();
  const [title, setTitle] = useState(initialTitle);
  const [tags, setTags] = useState(initialTags.join(", "));
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  /** Close natively first so the browser restores focus; the dialog's close event then calls onClose. */
  function close() {
    ref.current?.close();
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (saving) return;
    if (!title.trim()) {
      setError("Please give it a title.");
      return;
    }
    setSaving(true);
    const result = await onSubmit(title.trim(), parseTags(tags));
    setSaving(false);
    if (result.ok) close();
    else setError(result.message);
  }

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      aria-labelledby={`${id}-heading`}
      className="m-auto w-[min(28rem,calc(100vw-2rem))] rounded-2xl border border-border bg-surface p-0 text-text shadow-xl backdrop:bg-black/40"
    >
      <form onSubmit={submit} className="p-6" noValidate>
        <h2 id={`${id}-heading`} className="font-display text-2xl tracking-tight">
          {heading}
        </h2>

        <div className="mt-5">
          <Label htmlFor={`${id}-title`}>Title</Label>
          <Input
            id={`${id}-title`}
            value={title}
            maxLength={TITLE_MAX_CHARS}
            onChange={(e) => {
              setTitle(e.target.value);
              setError(null);
            }}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? `${id}-error` : undefined}
            autoFocus
          />
        </div>

        <div className="mt-4">
          <Label htmlFor={`${id}-tags`}>Tags (optional)</Label>
          <Input id={`${id}-tags`} value={tags} onChange={(e) => setTags(e.target.value)} aria-describedby={`${id}-tags-hint`} placeholder="e.g. work, email" />
          <Hint id={`${id}-tags-hint`}>Separate tags with commas. Up to {TAG_LIMITS.maxTags}.</Hint>
        </div>

        {error && (
          <p id={`${id}-error`} role="alert" className="mt-3 text-sm font-medium text-danger">
            {error}
          </p>
        )}

        <div className="mt-6 flex justify-end gap-2">
          <Button variant="secondary" onClick={close}>
            Cancel
          </Button>
          <Button type="submit" disabled={saving}>
            {saving ? "Saving…" : submitLabel}
          </Button>
        </div>
      </form>
    </dialog>
  );
}
