"use client";

import { useSearchParams } from "next/navigation";
import { Alert } from "@/components/ui/Feedback";

/** Shown when Google or an email link sent the visitor back without a valid sign-in. */
export function SignInError() {
  if (!useSearchParams().has("error")) return null;
  return (
    <Alert tone="error" title="That sign-in didn't work" className="mb-6 max-w-md">
      It may have been cancelled, or the link expired or was opened in a different browser. Please try again.
    </Alert>
  );
}
