import type { FileStatus } from "@formatarr/contract";
import { cva } from "class-variance-authority";
import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

export const statusColorVariants = cva("", {
  variants: {
    status: {
      pending: "bg-pending",
      queued: "bg-queued",
      processing: "bg-processing",
      done: "bg-done",
      failed: "bg-failed",
    } satisfies Record<FileStatus, string>,
  },
});

export function Status({
  className,
  status,
  children,
  ...props
}: ComponentProps<"span"> & { status: FileStatus }) {
  return (
    <span
      className={cn("inline-flex items-center gap-2", className)}
      {...props}
    >
      <span
        aria-hidden="true"
        className={cn("size-2.5 shrink-0", statusColorVariants({ status }))}
      />
      {children}
    </span>
  );
}
