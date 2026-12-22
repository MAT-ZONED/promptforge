"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useAccount } from "@/components/account/account-store";
import { Button } from "@/components/ui/Button";
import { suggestTitle, type SavedPrompt } from "@/lib/saved-prompts";
import { accountPrompts } from "./account-prompts";
import { PromptDetailsDialog } from "./PromptDetailsDialog";
import { promptStore } from "./prompt-store";

interface SaveButtonProps {
  prompt: string;
  source: SavedPrompt["source"];
  /** Text to base the suggested title on, e.g. the user's original prompt. */
  titleFrom?: string;
  size?: "sm" | "md";
}

/** "Save" button that opens a title/tags dialog and stores the prompt in My Prompts. */
export function SaveButton({ prompt, source, titleFrom, size = "sm" }: SaveButtonProps) {
  const account = useAccount();
  const signedIn = Boolean(account?.enabled && account.user);
  const [open, setOpen] = useState(false);
  /** The prompt text that was last saved, so the confirmation disappears when the prompt changes. */
  const [savedText, setSavedText] = useState<string | null>(null);
  const saved = savedText === prompt;
  const statusRef = useRef<HTMLParagraphElement>(null);

  // The Save button disappears once saved, so move focus to the confirmation instead of losing it.
  useEffect(() => {
    if (saved) statusRef.current?.focus();
  }, [saved]);

  return (
    <>
      {saved ? (
        <p ref={statusRef} tabIndex={-1} role="status" className="inline-flex h-8 items-center gap-1 text-sm font-medium text-success">
          ✓ Saved to{" "}
          <Link href="/my-prompts" className="underline underline-offset-2">
            My Prompts
          </Link>
        </p>
      ) : (
        <Button variant="secondary" size={size} onClick={() => setOpen(true)} disabled={!prompt.trim() || !account}>
          <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" className="size-4">
            <path d="M5 3h10v14l-5-3.5L5 17V3Z" strokeLinejoin="round" />
          </svg>
          Save
        </Button>
      )}
      {open && (
        <PromptDetailsDialog
          heading="Save to My Prompts"
          submitLabel="Save"
          initialTitle={suggestTitle(titleFrom || prompt)}
          initialTags={[]}
          onSubmit={async (title, tags) => {
            const result = await (signedIn ? accountPrompts : promptStore).add({ title, tags, prompt, source });
            if (result.ok) setSavedText(prompt);
            return result;
          }}
          onClose={() => setOpen(false)}
        />
      )}
    </>
  );
}
