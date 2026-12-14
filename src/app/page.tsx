import { Improver } from "@/components/improver/Improver";
import { PageHeader } from "@/components/ui/PageHeader";

export default function HomePage() {
  return (
    <>
      <PageHeader
        title="Turn a rough idea into a great prompt"
        description="Paste what you have, even if it's messy. You'll get a clear, ready-to-copy prompt for ChatGPT, Claude, Gemini or any other AI."
      />
      <Improver />
    </>
  );
}
