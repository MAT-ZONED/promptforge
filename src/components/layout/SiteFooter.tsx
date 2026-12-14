import { siteConfig } from "@/config/site";

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-border">
      <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-8 text-sm text-muted sm:flex-row sm:justify-between sm:px-6">
        <p>
          {siteConfig.name}: {siteConfig.tagline.toLowerCase()}.
        </p>
        <p>Your saved prompts stay in this browser. Nothing is stored on our servers.</p>
      </div>
    </footer>
  );
}
