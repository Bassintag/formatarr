import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

export function Format({ className, ...props }: ComponentProps<"span">) {
  return (
    <span
      className={cn(
        "inline-flex overflow-hidden rounded-md border border-line bg-surface font-mono text-data",
        className,
      )}
      {...props}
    />
  );
}

export function FormatValue({ className, ...props }: ComponentProps<"span">) {
  return (
    <span
      className={cn(
        "px-2 py-1 text-muted not-last:after:content-['_→']",
        className,
      )}
      {...props}
    />
  );
}

export function FormatTarget({
  className,
  ...props
}: ComponentProps<"strong">) {
  return (
    <strong
      className={cn("bg-fg px-2 py-1 font-semibold text-canvas", className)}
      {...props}
    />
  );
}
