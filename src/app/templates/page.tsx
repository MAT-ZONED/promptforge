import type { Metadata } from "next";
import { pageMetadata } from "@/config/metadata";
import { TemplateLibrary } from "@/components/templates/TemplateLibrary";
import { PageHeader } from "@/components/ui/PageHeader";
import { TEMPLATES } from "@/data/templates";

const description = `${TEMPLATES.length} ready-to-use prompt templates for writing, coding, marketing, study, business, productivity and creative work.`;

export const metadata: Metadata = pageMetadata({ title: "Prompt Templates", description, path: "/templates" });

export default function TemplatesPage() {
  return (
    <>
      <PageHeader
        eyebrow={`Template library · ${TEMPLATES.length} prompts`}
        title={<>Start from a <em>proven</em> prompt</>}
        description="Swap the highlighted [PLACEHOLDERS] for your details, or open it in the Builder to fill it in step by step."
      />
      <TemplateLibrary />
    </>
  );
}
