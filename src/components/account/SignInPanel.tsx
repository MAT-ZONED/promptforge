"use client";

import Link from "next/link";
import { useActionState } from "react";
import { signInWithEmail, signInWithGoogle, type SignInState } from "@/app/auth/actions";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Alert, Skeleton } from "@/components/ui/Feedback";
import { Input, Label } from "@/components/ui/Field";
import { useAccount } from "./account-store";

const IDLE: SignInState = { status: "idle" };

export function SignInPanel() {
  const account = useAccount();
  const [google, googleAction, googlePending] = useActionState(signInWithGoogle, IDLE);
  const [email, emailAction, emailPending] = useActionState(signInWithEmail, IDLE);

  if (!account) return <Skeleton className="h-40 w-full max-w-md" />;
  if (!account.enabled) return <Alert className="max-w-md">Accounts aren&apos;t switched on yet. You can use everything else on the site without one.</Alert>;
  if (account.user) {
    return (
      <Card className="max-w-md space-y-4">
        <p>You&apos;re signed in as {account.user.email}.</p>
        <ButtonLink href="/">Improve a prompt</ButtonLink>
      </Card>
    );
  }

  return (
    <Card className="max-w-md space-y-5">
      <form action={googleAction}>
        <Button type="submit" size="lg" className="w-full" disabled={googlePending}>
          {googlePending ? "Opening Google…" : "Continue with Google"}
        </Button>
        {google.status === "error" && (
          <p role="alert" className="mt-3 text-sm font-medium text-danger">
            {google.message}
          </p>
        )}
      </form>

      {account.emailSignIn &&
        (email.status === "sent" ? (
          <Alert tone="success" title="Check your email">
            We sent a sign-in link to {email.email}. Open it in this same browser.
          </Alert>
        ) : (
          <form action={emailAction} className="border-t border-border pt-5" noValidate>
            <Label htmlFor="sign-in-email">Or get a sign-in link by email</Label>
            <Input
              id="sign-in-email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              aria-invalid={email.status === "error"}
              aria-describedby={email.status === "error" ? "sign-in-email-error" : undefined}
            />
            {email.status === "error" && (
              <p id="sign-in-email-error" role="alert" className="mt-2 text-sm font-medium text-danger">
                {email.message}
              </p>
            )}
            <Button type="submit" variant="secondary" className="mt-3 w-full" disabled={emailPending}>
              {emailPending ? "Sending…" : "Email me a link"}
            </Button>
          </form>
        ))}

      <p className="text-sm text-muted">
        We store your basic Google profile, your saved prompts and how many AI prompts you&apos;ve used. See our{" "}
        <Link href="/privacy" className="underline underline-offset-2 hover:text-text">
          privacy policy
        </Link>
        .
      </p>
    </Card>
  );
}
