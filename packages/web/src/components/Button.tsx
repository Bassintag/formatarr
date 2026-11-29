import { Button as BaseButton } from "@base-ui/react/button";
import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

export const buttonVariants = cva(
  "inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-md border font-sans text-body font-semibold data-disabled:cursor-default data-disabled:opacity-45 *:[svg]:-mx-0.75 *:[svg]:size-4",
  {
    variants: {
      variant: {
        solid: "border-fg bg-fg text-canvas not-data-disabled:hover:opacity-85",
        outline: "border-control text-fg not-data-disabled:hover:bg-line",
      },
      size: {
        default: "px-4",
        icon: "w-11 shrink-0",
      },
    },
    defaultVariants: { variant: "outline", size: "default" },
  },
);

export function Button({
  className,
  variant,
  size,
  ...props
}: Omit<ComponentProps<typeof BaseButton>, "className"> &
  VariantProps<typeof buttonVariants> & { className?: string }) {
  return (
    <BaseButton
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  );
}
