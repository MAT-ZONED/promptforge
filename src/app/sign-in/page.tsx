import type { Metadata } from "next";
import { Suspense } from "react";
import { SignInError } from "@/components/account/SignInError";
import { SignInPanel } from "@/components/account/SignInPanel";
import { PageHeader } from "@/components/ui/PageHeader";
import { pageMetadata } from "@/config/metadata";
import { TRIAL_PROMPTS } from "@/config/trial";

const description = `Sign in to get ${TRIAL_PROMPTS} free AI prompts and open your saved prompts on any device.`;

export const metadata: Metadata = {
  ...pageMetadata({ title: "Sign in", description, path: "/sign-in" }),
  robots: { index: false },
};

export default function SignInPage() {
  return (
    <>
      <PageHeader eyebrow="Your account" title={<>Sign <em>in</em></>} description={description} />
      <Suspense>
        <SignInError />
      </Suspense>
      <SignInPanel />
    </>
  );
}
