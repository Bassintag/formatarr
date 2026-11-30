import { Field as BaseField } from "@base-ui/react/field";
import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

export function Field({
  className,
  ...props
}: Omit<ComponentProps<typeof BaseField.Root>, "className"> & {
  className?: string;
}) {
  return (
    <BaseField.Root
      className={cn("flex flex-col gap-2", className)}
      {...props}
    />
  );
}

export function FieldLabel({
  className,
  ...props
}: Omit<ComponentProps<typeof BaseField.Label>, "className"> & {
  className?: string;
}) {
  return (
    <BaseField.Label className={cn("font-semibold", className)} {...props} />
  );
}

export function FieldDescription({
  className,
  ...props
}: Omit<ComponentProps<typeof BaseField.Description>, "className"> & {
  className?: string;
}) {
  return (
    <BaseField.Description
      className={cn("font-normal text-muted", className)}
      {...props}
    />
  );
}

export function FieldError({
  className,
  ...props
}: Omit<ComponentProps<typeof BaseField.Error>, "className"> & {
  className?: string;
}) {
  return (
    <BaseField.Error className={cn("text-failed", className)} {...props} />
  );
}
