import type { ComponentProps } from "react";
import { Button } from "@/components/Button";
import { cn } from "@/lib/cn";
import { m } from "@/paraglide/messages.js";

export function Pagination({
  page,
  total,
  pageSize,
  onPageChange,
  className,
  children,
  ...props
}: ComponentProps<"div"> & {
  page: number;
  total: number;
  pageSize: number;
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
          {m.commonPrevious()}
        </Button>
        <Button
          disabled={(page + 1) * pageSize >= total}
          onClick={() => onPageChange(page + 1)}
        >
          {m.commonNext()}
        </Button>
      </div>
    </div>
  );
}
