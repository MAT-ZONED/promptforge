import Link from "next/link";
import { siteConfig } from "@/config/site";
import { LogoMark } from "./Logo";

export function SiteFooter() {
  return (
    <footer className="mt-8 border-t border-border bg-surface-muted/40">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-[1.4fr_1fr]">
        <div>
          <div className="flex items-center gap-2.5">
            <LogoMark />
            <span className="font-display text-2xl tracking-tight">{siteConfig.name}</span>
          </div>
          <p className="mt-4 max-w-sm font-display text-2xl leading-snug text-muted italic">
            Better questions, better answers.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-8 text-sm">
          <nav aria-label="Footer">
            <p className="eyebrow text-muted">Tools</p>
            <ul className="mt-3 space-y-2">
              {siteConfig.nav.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="text-text/80 transition-colors hover:text-accent">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div>
            <p className="eyebrow text-muted">Privacy</p>
            <p className="mt-3 leading-relaxed text-text/80">
              Without an account, saved prompts stay in your browser. With one, they&apos;re stored in your account. AI rewrites are processed by Anthropic.
            </p>
            <Link href="/privacy" className="mt-3 inline-block font-medium underline decoration-accent/50 underline-offset-4 hover:decoration-accent">
              Privacy policy
            </Link>
          </div>
        </div>
      </div>
      <div className="border-t border-border">
        <p className="mx-auto max-w-6xl px-4 py-5 text-xs text-muted sm:px-6">
          {siteConfig.name}. Works with ChatGPT, Claude, Gemini and any other AI.
        </p>
      </div>
    </footer>
  );
}
