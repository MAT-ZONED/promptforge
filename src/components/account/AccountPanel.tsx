"use client";

import { useState } from "react";
import { signOut } from "@/app/auth/actions";
import { clearDraft } from "@/components/improver/draft-store";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState, Skeleton } from "@/components/ui/Feedback";
import { GetMoreButton } from "./GetMoreButton";
import { useAccount } from "./account-store";

export function AccountPanel() {
  const account = useAccount();
  const [leaving, setLeaving] = useState(false);
  const [failed, setFailed] = useState(false);

  if (!account) return <Skeleton className="h-56 w-full max-w-xl" />;
  if (!account.enabled || !account.user) {
    return (
      <EmptyState title="You're not signed in" action={<ButtonLink href="/sign-in">Sign in</ButtonLink>}>
        Sign in to see your AI prompts and saved library.
      </EmptyState>
    );
  }

  const { user, trialLimit, aiAvailable } = account;

  async function leave() {
    setLeaving(true);
    setFailed(false);
    const signedOut = await signOut().catch(() => false);
    if (!signedOut) {
      setLeaving(false);
      setFailed(true);
      return;
    }
    clearDraft();
    // A full page load, so nothing from this account stays in memory.
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.assign("/");
  }

  return (
    <Card className="max-w-xl space-y-6">
      <div>
        <p className="eyebrow text-muted">Signed in as</p>
        <p className="mt-2 break-all text-lg">{user.email}</p>
      </div>
      {aiAvailable && (
        <div className="border-t border-border pt-6">
          <p className="eyebrow text-muted">Free AI prompts</p>
          <p className="mt-2 font-display text-4xl tracking-tight">
            {user.trialLeft === null ? "Couldn't load your count" : `${user.trialLeft} of ${trialLimit} left`}
          </p>
          <p className="mb-4 mt-2 text-sm text-muted">Each AI rewrite uses one, including &ldquo;Improve again&rdquo;. The basic improver is always free.</p>
          <GetMoreButton />
        </div>
      )}
      <div className="flex flex-wrap gap-2 border-t border-border pt-6">
        <ButtonLink href="/my-prompts" variant="secondary">
          My Prompts
        </ButtonLink>
        <Button variant="ghost" onClick={leave} disabled={leaving}>
          {leaving ? "Signing out…" : "Sign out"}
        </Button>
      </div>
      {failed && (
        <p role="alert" className="text-sm font-medium text-danger">
          We couldn&apos;t sign you out. Please try again.
        </p>
      )}
    </Card>
  );
}
