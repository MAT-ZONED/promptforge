import type { Metadata } from "next";
import { pageMetadata } from "@/config/metadata";
import { PromptHistory } from "@/components/history/PromptHistory";
import { PageHeader } from "@/components/ui/PageHeader";

const description = "Your saved prompts, stored privately in this browser.";

export const metadata: Metadata = {
  ...pageMetadata({ title: "My Prompts", description, path: "/my-prompts" }),
  // Personal, browser-only content: nothing useful for search engines.
  robots: { index: false },
};

export default function MyPromptsPage() {
  return (
    <>
      <PageHeader eyebrow="Your library" title={<>My <em>prompts</em></>} description="Prompts you've saved. They're stored in this browser only, with no account needed." />
      <PromptHistory />
    </>
  );
}
