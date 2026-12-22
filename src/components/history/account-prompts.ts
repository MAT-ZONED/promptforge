"use client";

import { useSyncExternalStore } from "react";
import { PROMPT_BATCH_SIZE, PromptsResponseSchema, type PromptsResponse } from "@/lib/account/schemas";
import { sortNewestFirst, type NewSavedPrompt, type SavedPrompt } from "@/lib/saved-prompts";
import type { StoreResult } from "./prompt-store";

/** Saved prompts kept in the signed-in person's account, through /api/prompts. */
export type AccountPrompts = { status: "loading" } | { status: "error"; message: string } | { status: "ready"; list: SavedPrompt[] };

const LOADING: AccountPrompts = { status: "loading" };
let state: AccountPrompts = LOADING;
let requested = false;
const listeners = new Set<() => void>();

function set(next: AccountPrompts) {
  state = next;
  listeners.forEach((l) => l());
}

function change(edit: (list: SavedPrompt[]) => SavedPrompt[]) {
  if (state.status === "ready") set({ status: "ready", list: sortNewestFirst(edit(state.list)) });
}

async function call(path: string, method: string, body?: unknown): Promise<PromptsResponse> {
  try {
    const res = await fetch(path, {
      method,
      ...(body === undefined ? {} : { headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }),
    });
    const parsed = PromptsResponseSchema.safeParse(await res.json());
    if (parsed.success) return parsed.data;
  } catch (error) {
    console.error(error);
  }
  return { ok: false, message: "We couldn't connect. Check your internet connection and try again." };
}

async function load() {
  requested = true;
  set(LOADING);
  const res = await call("/api/prompts", "GET");
  set(res.ok ? { status: "ready", list: res.prompts } : { status: "error", message: res.message });
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (!requested) void load();
  return () => listeners.delete(listener);
}

/** Loads the account's prompts when first used. */
export function useAccountPrompts(): AccountPrompts {
  return useSyncExternalStore(subscribe, () => state, () => LOADING);
}

export const accountPrompts = {
  reload: load,

  async add(input: NewSavedPrompt): Promise<StoreResult> {
    const res = await call("/api/prompts", "POST", { prompts: [input] });
    if (!res.ok) return res;
    change((list) => [...res.prompts, ...list]);
    return { ok: true };
  },

  async update(id: string, patch: { title: string; tags: string[] }): Promise<StoreResult> {
    const res = await call(`/api/prompts/${id}`, "PATCH", patch);
    if (!res.ok) return res;
    change((list) => list.map((p) => res.prompts.find((updated) => updated.id === p.id) ?? p));
    return { ok: true };
  },

  async remove(id: string): Promise<StoreResult> {
    const res = await call(`/api/prompts/${id}`, "DELETE");
    if (!res.ok) return res;
    change((list) => list.filter((p) => p.id !== id));
    return { ok: true };
  },

  /** Copies browser prompts into the account in batches, reporting each batch once it is safely stored. */
  async importAll(prompts: SavedPrompt[], onStored: (ids: string[]) => void): Promise<StoreResult> {
    for (let i = 0; i < prompts.length; i += PROMPT_BATCH_SIZE) {
      const batch = prompts.slice(i, i + PROMPT_BATCH_SIZE);
      const res = await call("/api/prompts", "POST", {
        prompts: batch.map(({ title, prompt, tags, source, createdAt }) => ({ title, prompt, tags, source, createdAt })),
      });
      if (!res.ok) return res;
      onStored(batch.map((p) => p.id));
      change((list) => [...res.prompts, ...list]);
    }
    return { ok: true };
  },
};
