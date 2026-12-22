import type { Metadata } from "next";
import { AccountPanel } from "@/components/account/AccountPanel";
import { PageHeader } from "@/components/ui/PageHeader";
import { pageMetadata } from "@/config/metadata";

const description = "Your free AI prompts and account settings.";

export const metadata: Metadata = {
  ...pageMetadata({ title: "Account", description, path: "/account" }),
  robots: { index: false },
};

export default function AccountPage() {
  return (
    <>
      <PageHeader eyebrow="Your account" title={<>Your <em>account</em></>} description={description} />
      <AccountPanel />
    </>
  );
}
