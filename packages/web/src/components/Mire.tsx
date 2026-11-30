import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

const mireVariants = cva(
  "bg-[linear-gradient(to_right,var(--color-pending)_20%,var(--color-processing)_0_40%,var(--color-queued)_0_60%,var(--color-done)_0_80%,var(--color-failed)_0)]",
  {
    variants: {
      size: {
        sm: "h-1.5",
        lg: "h-40",
      },
    },
    defaultVariants: { size: "sm" },
  },
);

export function Mire({
  className,
  size,
  ...props
}: ComponentProps<"div"> & VariantProps<typeof mireVariants>) {
  return (
    <div
      aria-hidden="true"
      className={cn(mireVariants({ size }), className)}
      {...props}
    />
  );
}
