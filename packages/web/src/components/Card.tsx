import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

export function Card({ className, ...props }: ComponentProps<"section">) {
  return (
    <section
      className={cn("rounded-md border border-line bg-surface", className)}
      {...props}
    />
  );
}

const cardHeaderVariants = cva("border-b border-line", {
  variants: {
    variant: {
      default: "p-4",
      toolbar:
        "flex min-h-15 flex-wrap items-center justify-between gap-2 px-4 py-2",
    },
  },
  defaultVariants: { variant: "default" },
});

export function CardHeader({
  className,
  variant,
  ...props
}: ComponentProps<"div"> & VariantProps<typeof cardHeaderVariants>) {
  return (
    <div
      className={cn(cardHeaderVariants({ variant }), className)}
      {...props}
    />
  );
}

export function CardTitle({ className, ...props }: ComponentProps<"h2">) {
  return (
    <h2 className={cn("font-display text-heading", className)} {...props} />
  );
}

export function CardBody({ className, ...props }: ComponentProps<"div">) {
  return <div className={cn("p-4", className)} {...props} />;
}

export function CardFooter({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "flex flex-wrap justify-end gap-2 border-t border-line p-4",
        className,
      )}
      {...props}
    />
  );
}
