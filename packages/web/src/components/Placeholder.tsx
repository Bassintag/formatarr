import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

export function Placeholder({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "flex flex-col items-center gap-4 px-4 py-16 text-center",
        className,
      )}
      {...props}
    />
  );
}

export function PlaceholderTitle({ className, ...props }: ComponentProps<"p">) {
  return <p className={cn("font-display text-title text-fg")} {...props} />;
}

export function PlaceholderDescription({
  className,
  ...props
}: ComponentProps<"p">) {
  return <p className={cn("text-body text-muted")} {...props} />;
}
