import { Progress as BaseProgress } from "@base-ui/react/progress";
import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

export function Progress({
  className,
  ...props
}: Omit<ComponentProps<typeof BaseProgress.Root>, "className"> & {
  className?: string;
}) {
  return (
    <BaseProgress.Root
      className={cn("flex items-center gap-4", className)}
      {...props}
    />
  );
}

export function ProgressTrack({
  className,
  ...props
}: Omit<ComponentProps<typeof BaseProgress.Track>, "className"> & {
  className?: string;
}) {
  return (
    <BaseProgress.Track
      className={cn("h-2 flex-1 bg-line", className)}
      {...props}
    >
      <BaseProgress.Indicator className="bg-processing" />
    </BaseProgress.Track>
  );
}

export function ProgressValue({
  className,
  ...props
}: Omit<ComponentProps<typeof BaseProgress.Value>, "className"> & {
  className?: string;
}) {
  return (
    <BaseProgress.Value
      className={cn("font-mono text-data", className)}
      {...props}
    />
  );
}
