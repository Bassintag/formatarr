import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";

export function Section({
  title,
  className,
  children,
  ...props
}: ComponentProps<"section"> & { title: string }) {
  return (
    <section className={cn("flex flex-col gap-2", className)} {...props}>
      <h3 className="font-display text-heading">{title}</h3>
      {children}
    </section>
  );
}

export function Facts({ className, ...props }: ComponentProps<"dl">) {
  return (
    <dl
      className={cn(
        "grid grid-cols-[120px_minmax(0,1fr)] gap-x-4 gap-y-2",
        className,
      )}
      {...props}
    />
  );
}

export function Fact({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <>
      <dt className="text-muted">{label}</dt>
      <dd className="font-mono text-data wrap-anywhere">{children}</dd>
    </>
  );
}
