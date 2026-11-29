import { Select as BaseSelect } from "@base-ui/react/select";
import { Check, ChevronDown } from "lucide-react";
import { type ComponentProps, use } from "react";
import { DialogContext } from "@/components/Dialog";
import { controlVariants } from "@/components/Input";
import { cn } from "@/lib/cn";

export const Select = BaseSelect.Root;

export const SelectValue = BaseSelect.Value;

export function SelectLabel({
  className,
  ...props
}: Omit<ComponentProps<typeof BaseSelect.Label>, "className"> & {
  className?: string;
}) {
  return (
    <BaseSelect.Label className={cn("font-semibold", className)} {...props} />
  );
}

export function SelectTrigger({
  className,
  children,
  ...props
}: Omit<ComponentProps<typeof BaseSelect.Trigger>, "className"> & {
  className?: string;
}) {
  return (
    <BaseSelect.Trigger
      className={cn(
        controlVariants(),
        "inline-flex cursor-pointer items-center justify-between gap-2 data-disabled:cursor-default",
        className,
      )}
      {...props}
    >
      {children}
      <BaseSelect.Icon>
        <ChevronDown className="size-4" strokeWidth={1.5} />
      </BaseSelect.Icon>
    </BaseSelect.Trigger>
  );
}

export function SelectPopup({
  className,
  ...props
}: Omit<ComponentProps<typeof BaseSelect.Popup>, "className"> & {
  className?: string;
}) {
  const dialog = use(DialogContext);

  return (
    <BaseSelect.Portal container={dialog?.element}>
      <BaseSelect.Positioner
        alignItemWithTrigger={false}
        positionMethod="fixed"
        sideOffset={4}
      >
        <BaseSelect.Popup
          className={cn(
            "max-h-(--available-height) min-w-(--anchor-width) overflow-y-auto rounded-md border border-control bg-surface py-1 outline-none",
            className,
          )}
          {...props}
        />
      </BaseSelect.Positioner>
    </BaseSelect.Portal>
  );
}

export function SelectItem({
  className,
  children,
  ...props
}: Omit<ComponentProps<typeof BaseSelect.Item>, "className"> & {
  className?: string;
}) {
  return (
    <BaseSelect.Item
      className={cn(
        "flex h-11 cursor-pointer items-center justify-between gap-4 px-2 font-mono text-data outline-none data-disabled:cursor-default data-disabled:opacity-45 data-highlighted:bg-line",
        className,
      )}
      {...props}
    >
      <BaseSelect.ItemText>{children}</BaseSelect.ItemText>
      <BaseSelect.ItemIndicator>
        <Check className="size-4" strokeWidth={1.5} />
      </BaseSelect.ItemIndicator>
    </BaseSelect.Item>
  );
}
