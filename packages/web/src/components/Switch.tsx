import { Switch as BaseSwitch } from "@base-ui/react/switch";
import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

export function Switch({
  className,
  ...props
}: Omit<ComponentProps<typeof BaseSwitch.Root>, "className"> & {
  className?: string;
}) {
  return (
    <BaseSwitch.Root
      className={cn(
        "relative inline-flex h-5.5 w-10 shrink-0 cursor-pointer items-center rounded-full border border-control p-0.5 after:absolute after:inset-x-0 after:-inset-y-3 data-checked:border-fg data-checked:bg-fg data-disabled:cursor-default data-disabled:opacity-45",
        className,
      )}
      {...props}
    >
      <BaseSwitch.Thumb className="size-4 rounded-full bg-control data-checked:translate-x-4.5 data-checked:bg-surface" />
    </BaseSwitch.Root>
  );
}
