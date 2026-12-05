import type { ComponentProps, ReactNode } from "react";
import { Button } from "@/components/Button";
import { Dialog, DialogHeader } from "@/components/Dialog";
import type { usePopover } from "@/hooks/usePopover";

export function PopoverButton({
  dialog,
  dialogTitle,
  dialogContent,
  ...props
}: ComponentProps<typeof Button> & {
  dialog: ReturnType<typeof usePopover>;
  dialogTitle: ReactNode;
  dialogContent: ReactNode;
}) {
  return (
    <>
      <Button popoverTarget={dialog.id} {...props} />
      <Dialog id={dialog.id}>
        <DialogHeader>{dialogTitle}</DialogHeader>
        {dialogContent}
      </Dialog>
    </>
  );
}
