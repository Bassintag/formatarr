import type { FileStatus } from "@formatarr/contract";
import type { ComponentProps } from "react";
import { statusColorVariants } from "@/components/Status";
import { cn } from "@/lib/cn";

export function Distribution({
  className,
  ...props
}: ComponentProps<"div"> & { "aria-label": string }) {
  return (
    <div
      role="img"
      className={cn("flex h-6 gap-0.5 bg-line", className)}
      {...props}
    />
  );
}

export function DistributionSegment({
  className,
  status,
  value,
  style,
  ...props
}: ComponentProps<"div"> & { status: FileStatus; value: number }) {
  if (value === 0) {
    return null;
  }
  return (
    <div
      className={cn(
        "min-w-1.5 basis-0",
        statusColorVariants({ status }),
        className,
      )}
      style={{ flexGrow: value, ...style }}
      {...props}
    />
  );
}
