"use client";

import { useSyncExternalStore } from "react";
import {
  TITLE_MAX_CHARS,
  createSavedPrompt,
  parseSavedPrompts,
  sortNewestFirst,
  type NewSavedPrompt,
  type SavedPrompt,
} from "@/lib/saved-prompts";

/** Browser storage for My Prompts (localStorage), used when nobody is signed in. Accounts use account-prompts.ts. */
const STORAGE_KEY = "promptforge:saved-prompts";
const CHANGE_EVENT = "promptforge:saved-prompts-changed";

export type StoreResult = { ok: true } | { ok: false; message: string };

let cachedRaw: string | null | undefined;
let cachedList: SavedPrompt[] = [];

function readRaw(): string | null {
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

/** Returns the same array until storage changes, as useSyncExternalStore requires. */
function getSnapshot(): SavedPrompt[] {
  const raw = readRaw();
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    cachedList = sortNewestFirst(parseSavedPrompts(raw));
  }
  return cachedList;
}

function subscribe(onChange: () => void): () => void {
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY || e.key === null) onChange(); // other tabs
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(CHANGE_EVENT, onChange); // this tab
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(CHANGE_EVENT, onChange);
  };
}

function write(list: SavedPrompt[]): StoreResult {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  } catch {
    return { ok: false, message: "Your browser wouldn't let us save. Storage may be full or turned off (e.g. private browsing)." };
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
  return { ok: true };
}

/** Saved prompts, newest first. `null` until the browser has loaded them (during server render and hydration). */
export function useSavedPrompts(): SavedPrompt[] | null {
  return useSyncExternalStore(subscribe, getSnapshot, () => null);
}

export const promptStore = {
  add(input: NewSavedPrompt): StoreResult {
    const entry = createSavedPrompt(input, new Date(), crypto.randomUUID());
    return write([entry, ...getSnapshot()]);
  },

  update(id: string, patch: { title?: string; tags?: string[] }): StoreResult {
    const title = patch.title?.trim().slice(0, TITLE_MAX_CHARS);
    if (patch.title !== undefined && !title) return { ok: false, message: "Please give it a title." };
    return write(
      getSnapshot().map((p) => (p.id === id ? { ...p, ...(title ? { title } : {}), ...(patch.tags ? { tags: patch.tags } : {}) } : p)),
    );
  },

  remove(id: string): StoreResult {
    return promptStore.removeMany([id]);
  },

  removeMany(ids: string[]): StoreResult {
    return write(getSnapshot().filter((p) => !ids.includes(p.id)));
  },
};
