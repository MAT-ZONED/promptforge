"use client";

import { useSyncExternalStore } from "react";

/** Keeps the last submitted prompt for this tab, so it's still there after signing in. */
const KEY = "promptforge:draft";
const noSubscription = () => () => {};

function read(): string {
  try {
    return sessionStorage.getItem(KEY) ?? "";
  } catch {
    return "";
  }
}

export function useDraft(): string {
  return useSyncExternalStore(noSubscription, read, () => "");
}

export function saveDraft(prompt: string): void {
  try {
    sessionStorage.setItem(KEY, prompt);
  } catch {
    // Storage is off: the prompt just won't be restored.
  }
}

export function clearDraft(): void {
  try {
    sessionStorage.removeItem(KEY);
  } catch {
    // Storage is off, so there is nothing to clear.
  }
}
