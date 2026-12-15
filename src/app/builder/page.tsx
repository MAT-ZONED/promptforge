import type { Metadata } from "next";
import { pageMetadata } from "@/config/metadata";
import { Suspense } from "react";
import { BuilderFromQuery, BuilderSkeleton } from "@/components/builder/BuilderFromQuery";
import { PageHeader } from "@/components/ui/PageHeader";

const description = "Build a strong AI prompt step by step: role, task, context, format, constraints and examples, with a live preview.";

export const metadata: Metadata = pageMetadata({ title: "Guided Builder", description, path: "/builder" });

export default function BuilderPage() {
  return (
    <>
      <PageHeader
        eyebrow="Guided builder"
        title={<>Build it <em>step by step</em></>}
        description="Answer a few simple questions and watch your prompt take shape. Only the Task step is required."
      />
      {/* Reading ?template= needs the URL, so the static shell shows a skeleton until it hydrates. */}
      <Suspense fallback={<BuilderSkeleton />}>
        <BuilderFromQuery />
      </Suspense>
    </>
  );
}
