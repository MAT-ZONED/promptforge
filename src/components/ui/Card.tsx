import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

export function Card({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={cn("rounded-[1.25rem] border border-border bg-surface p-5 shadow-card sm:p-7", className)}
      {...props}
    />
  );
}
