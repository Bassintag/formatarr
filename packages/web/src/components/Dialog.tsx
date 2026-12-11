import { X } from "lucide-react";
import { type ComponentProps, createContext, use, useState } from "react";
import { Button } from "@/components/Button";
import { cn } from "@/lib/cn";
import { m } from "@/paraglide/messages.js";

export const DialogContext = createContext<{
  id: string;
  element: HTMLDialogElement | null;
} | null>(null);

export function DialogRoot({
  id,
  className,
  ...props
}: ComponentProps<"dialog"> & { id: string }) {
  const [element, setElement] = useState<HTMLDialogElement | null>(null);

  return (
    <DialogContext value={{ id, element }}>
      <dialog
        ref={setElement}
        id={id}
        popover="auto"
        aria-labelledby={`${id}-title`}
        className={cn(
          "pointer-events-auto has-[dialog:popover-open]:pointer-events-none",
          className,
        )}
        {...props}
      />
    </DialogContext>
  );
}

export function Dialog({
  className,
  ...props
}: ComponentProps<typeof DialogRoot>) {
  return (
    <DialogRoot
      className={cn(
        "m-auto max-h-[calc(100%-12rem)] w-[calc(100%-2rem)] max-w-120 flex-col overflow-hidden rounded-md border border-line bg-surface text-fg backdrop:bg-canvas/85 open:flex",
        className,
      )}
      {...props}
    />
  );
}

export function DialogHeader({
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
      <h2 id={`${dialog?.id}-title`} className="font-display text-heading">
        {children}
      </h2>
      <DialogClose aria-label={m.commonClose()}>
        <X strokeWidth={1.5} />
      </DialogClose>
    </header>
  );
}

export function DialogBody({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={cn("flex flex-col gap-4 overflow-auto p-4", className)}
      {...props}
    />
  );
}

export function DialogFooter({
  className,
  ...props
}: ComponentProps<"footer">) {
  return (
    <footer
      className={cn(
        "flex flex-wrap justify-end gap-2 border-t border-line p-4",
        className,
      )}
      {...props}
    />
  );
}

export function DialogClose(props: ComponentProps<typeof Button>) {
  const dialog = use(DialogContext);

  return (
    <Button popoverTarget={dialog?.id} popoverTargetAction="hide" {...props} />
  );
}
