"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { refreshAccount, useAccountUser } from "./account-store";

/** Paid plans don't exist yet, so this records interest and says so plainly. */
export function GetMoreButton() {
  const user = useAccountUser();
  const [status, setStatus] = useState<"idle" | "sending" | "failed">("idle");
  if (!user) return null;

  if (user.wantsMore) {
    return (
      <p role="status" className="text-sm font-medium">
        ✓ Thanks, we&apos;ve noted that you&apos;d like more. Paid plans aren&apos;t open yet.
      </p>
    );
  }

  async function send() {
    setStatus("sending");
    const ok = await fetch("/api/upgrade-interest", { method: "POST" }).then((r) => r.ok, () => false);
    if (ok) await refreshAccount();
    setStatus(ok ? "idle" : "failed");
  }

  return (
    <div>
      <Button size="sm" onClick={send} disabled={status === "sending"}>
        Get more prompts
      </Button>
      {status === "failed" && (
        <p role="alert" className="mt-2 text-sm font-medium text-danger">
          That didn&apos;t go through. Please try again.
        </p>
      )}
    </div>
  );
}
