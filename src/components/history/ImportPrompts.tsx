"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Feedback";
import { accountPrompts } from "./account-prompts";
import { promptStore, useSavedPrompts } from "./prompt-store";

/** Offers to move prompts saved in this browser into the account. Asks first, because the browser may be shared. */
export function ImportPrompts() {
  const local = useSavedPrompts();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  if (!local?.length) return null;
  const count = `${local.length} ${local.length === 1 ? "prompt" : "prompts"}`;

  async function move(prompts: NonNullable<typeof local>) {
    setBusy(true);
    setError(null);
    const result = await accountPrompts.importAll(prompts, (ids) => promptStore.removeMany(ids));
    if (!result.ok) setError(result.message);
    setBusy(false);
  }

  return (
    <Alert title={`This browser has ${count} saved from before you signed in`}>
      <p>Move them to your account to see them on any device. If someone else uses this browser, they may be theirs.</p>
      {error && (
        <p role="alert" className="mt-2 font-medium text-danger">
          {error}
        </p>
      )}
      <Button size="sm" className="mt-3" onClick={() => move(local)} disabled={busy}>
        {busy ? "Moving…" : `Move ${count} to my account`}
      </Button>
    </Alert>
  );
}
