"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { refreshAccount } from "@/components/account/account-store";
import { ImproveResponseSchema, type ImproveNotice, type ImproveRequest, type ImproveResult } from "@/lib/schemas";

export type ImproveState =
  | { status: "idle" }
  | { status: "loading"; previous?: ImproveResult }
  | { status: "success"; result: ImproveResult; notice?: ImproveNotice; request: ImproveRequest }
  | { status: "error"; message: string; previous?: ImproveResult };

/** Calls /api/improve. Shared by the home page improver and the Builder's "Polish". */
export function useImprove() {
  const [state, setState] = useState<ImproveState>({ status: "idle" });
  const controller = useRef<AbortController | null>(null);

  useEffect(() => () => controller.current?.abort(), []);

  const improve = useCallback(async (request: ImproveRequest) => {
    controller.current?.abort();
    const ac = new AbortController();
    controller.current = ac;

    setState((s) => ({ status: "loading", previous: s.status === "success" ? s.result : undefined }));

    try {
      const res = await fetch("/api/improve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(request),
        signal: ac.signal,
      });
      const parsed = ImproveResponseSchema.safeParse(await res.json().catch(() => null));

      if (!parsed.success) {
        setState({ status: "error", message: "We got an unexpected response. Please try again." });
      } else if (parsed.data.ok) {
        setState({ status: "success", result: parsed.data.result, notice: parsed.data.notice, request });
        void refreshAccount(); // the trial counter may have changed
      } else {
        setState({ status: "error", message: parsed.data.error.message });
      }
    } catch (error) {
      if (ac.signal.aborted) return;
      console.error(error);
      setState({ status: "error", message: "We couldn't connect. Check your internet connection and try again." });
    }
  }, []);

  const reset = useCallback(() => {
    controller.current?.abort();
    setState({ status: "idle" });
  }, []);

  return { state, improve, reset };
}
