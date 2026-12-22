"use client";

import { ButtonLink } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Feedback";
import { TRIAL_PROMPTS } from "@/config/trial";
import type { ImproveNotice } from "@/lib/schemas";
import { GetMoreButton } from "./GetMoreButton";

/** Explains why a result came from the built-in improver, and what to do about it. */
export function ImproveNoticeAlert({ notice }: { notice: ImproveNotice }) {
  switch (notice) {
    case "sign_in":
      return (
        <Alert title="This is the basic version">
          <p>Sign in to get {TRIAL_PROMPTS} prompts rewritten by AI, free. Your prompt will be waiting when you come back.</p>
          <ButtonLink href="/sign-in" size="sm" className="mt-3">
            Sign in free
          </ButtonLink>
        </Alert>
      );
    case "trial_used":
      return (
        <Alert title={`You've used your ${TRIAL_PROMPTS} free AI prompts`}>
          <p className="mb-3">You can keep using the basic improver below for as long as you like.</p>
          <GetMoreButton />
        </Alert>
      );
    case "daily_limit":
      return (
        <Alert title="The AI has reached its limit for today">
          Here&apos;s the basic version instead. It didn&apos;t use up one of your AI prompts, so please try again tomorrow.
        </Alert>
      );
    case "unavailable":
      return (
        <Alert title="The AI isn't available right now">
          Here&apos;s the basic version instead. It didn&apos;t use up one of your AI prompts.
        </Alert>
      );
  }
}
