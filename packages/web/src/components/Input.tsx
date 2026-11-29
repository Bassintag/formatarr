import { Input as BaseInput } from "@base-ui/react/input";
import { cva } from "class-variance-authority";
import { cn } from "@/lib/cn";

export const controlVariants = cva(
  "h-11 rounded-md border border-control bg-surface px-2 font-mono text-data text-fg data-disabled:opacity-45 data-invalid:border-failed",
);

export function Input({
  className,
  ...props
}: Omit<BaseInput.Props, "className"> & {
  className?: string;
}) {
  return <BaseInput className={cn(controlVariants(), className)} {...props} />;
}
