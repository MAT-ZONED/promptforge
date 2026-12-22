import type { Metadata } from "next";
import { pageMetadata } from "@/config/metadata";
import { PromptHistory } from "@/components/history/PromptHistory";
import { PageHeader } from "@/components/ui/PageHeader";

const description = "The prompts you've saved, ready to reuse.";

export const metadata: Metadata = {
  ...pageMetadata({ title: "My Prompts", description, path: "/my-prompts" }),
  // Personal content: nothing useful for search engines.
  robots: { index: false },
};

export default function MyPromptsPage() {
  return (
    <>
      <PageHeader eyebrow="Your library" title={<>My <em>prompts</em></>} description="The prompts you've saved, ready to copy and reuse." />
      <PromptHistory />
    </>
  );
}
