import type { ComponentProps } from "react";
import { Button } from "@/components/Button";
import { cn } from "@/lib/cn";

export function Pagination({
  page,
  hasNext,
  onPageChange,
  className,
  children,
  ...props
}: ComponentProps<"div"> & {
  page: number;
  hasNext: boolean;
  onPageChange: (page: number) => void;
}) {
  return (
    <div
      className={cn(
        "flex flex-row flex-wrap items-center justify-between gap-4",
        className,
      )}
      {...props}
    >
      <p className="text-muted">{children}</p>
      <div className="flex flex-row gap-2">
        <Button disabled={page === 0} onClick={() => onPageChange(page - 1)}>
          Previous
        </Button>
        <Button disabled={!hasNext} onClick={() => onPageChange(page + 1)}>
          Next
        </Button>
      </div>
    </div>
  );
}
