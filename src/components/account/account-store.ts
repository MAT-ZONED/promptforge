"use client";

import { useSyncExternalStore } from "react";
import { AccountStateSchema, type AccountState } from "@/lib/account/schemas";

/** Who is signed in and how many AI prompts they have left. Loaded once per page load, then on refreshAccount(). */
let state: AccountState | null = null;
let requested = false;
const listeners = new Set<() => void>();

export async function refreshAccount(): Promise<void> {
  requested = true;
  let next: AccountState | null = null;
  try {
    const parsed = AccountStateSchema.safeParse(await (await fetch("/api/account")).json());
    if (parsed.success) next = parsed.data;
  } catch (error) {
    console.error("[account] couldn't load:", error);
  }
  // Keep what we knew if a refresh fails; on a failed first load, carry on as if accounts were off.
  state = next ?? state ?? { enabled: false };
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  if (!requested) void refreshAccount();
  return () => listeners.delete(listener);
}

/** `null` while loading. */
export function useAccount(): AccountState | null {
  return useSyncExternalStore(subscribe, () => state, () => null);
}

/** The signed-in user, or `null` when loading, signed out or accounts are off. */
export function useAccountUser() {
  const account = useAccount();
  return account?.enabled ? account.user : null;
}
