import { X } from "lucide-react";
import { type ComponentProps, use } from "react";
import { DialogClose, DialogContext, DialogRoot } from "@/components/Dialog";
import { cn } from "@/lib/cn";
import { m } from "@/paraglide/messages.js";

export function Panel({
  className,
  ...props
}: ComponentProps<typeof DialogRoot>) {
  return (
    <DialogRoot
      className={cn(
        "inset-y-0 right-0 left-auto h-dvh max-h-none w-full max-w-120 flex-col overflow-hidden border-l border-line bg-surface text-fg backdrop:bg-canvas/85 open:flex",
        className,
      )}
      {...props}
    />
  );
}

export function PanelHeader({
  className,
  children,
  ...props
}: ComponentProps<"header">) {
  const dialog = use(DialogContext);

  return (
    <header
      className={cn(
        "flex items-center justify-between gap-2 border-b border-line px-4 py-2",
        className,
      )}
      {...props}
    >
      <h2
        id={`${dialog?.id}-title`}
        className="min-w-0 font-mono text-data font-semibold wrap-anywhere"
      >
        {children}
      </h2>
      <DialogClose aria-label={m.panelClose()} className="shrink-0">
        <X strokeWidth={1.5} />
      </DialogClose>
    </header>
  );
}

export function PanelBody({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={cn("flex grow flex-col gap-6 overflow-auto p-4", className)}
      {...props}
    />
  );
}
