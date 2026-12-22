"use client";

import Link from "next/link";
import { ButtonLink } from "@/components/ui/Button";
import { useAccount } from "./account-store";

/** Header control: "Sign in", or the trial counter linking to the account page. Hidden while accounts are off. */
export function AccountButton({ onNavigate }: { onNavigate: () => void }) {
  const account = useAccount();
  if (!account?.enabled) return null;
  if (!account.user) {
    return (
      <ButtonLink href="/sign-in" size="sm" onClick={onNavigate}>
        Sign in
      </ButtonLink>
    );
  }
  const { trialLeft, email } = account.user;
  return (
    <Link
      href="/account"
      onClick={onNavigate}
      className="flex h-9 items-center gap-2 whitespace-nowrap rounded-full border border-border bg-surface/70 pl-1 pr-3 text-sm font-medium shadow-card transition-colors hover:border-accent/50"
    >
      <span aria-hidden="true" className="grid size-7 place-items-center rounded-full bg-accent-soft text-xs uppercase text-accent-soft-fg">
        {email.charAt(0) || "?"}
      </span>
      <span className="sr-only">Your account. </span>
      {account.aiAvailable && trialLeft !== null ? (
        <span className="tabular-nums">
          {trialLeft} AI<span className="sr-only sm:not-sr-only"> left</span>
        </span>
      ) : <span>Account</span>}
    </Link>
  );
}
