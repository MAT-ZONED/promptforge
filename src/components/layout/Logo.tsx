import { cn } from "@/lib/cn";

/** Brand mark: an ember spark on an ink tile. Same shape as src/app/icon.svg. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <span aria-hidden="true" className={cn("grid size-8 place-items-center rounded-[10px] bg-ink shadow-card", className)}>
      <svg viewBox="6 6 20 20" className="size-[60%]">
        <path d="M16 6l2.6 7.4L26 16l-7.4 2.6L16 26l-2.6-7.4L6 16l7.4-2.6z" className="fill-accent" />
      </svg>
    </span>
  );
}
