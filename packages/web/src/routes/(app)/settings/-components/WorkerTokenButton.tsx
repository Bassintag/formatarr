import type { Worker } from "@formatarr/contract";
import { useMutation } from "@tanstack/react-query";
import type { ComponentProps } from "react";
import { Button } from "@/components/Button";
import {
  Dialog,
  DialogBody,
  DialogClose,
  DialogFooter,
  DialogHeader,
} from "@/components/Dialog";
import { usePopover } from "@/hooks/usePopover";
import { queryClient } from "@/lib/query";
import { q } from "@/orpc";
import { WorkerTokenDialog } from "./WorkerTokenDialog";

export function WorkerTokenButton({
  worker,
  ...props
}: ComponentProps<typeof Button> & { worker: Worker }) {
  const popover = usePopover();
  const tokenPopover = usePopover();
  const regenerate = useMutation(
    q.workers.regenerateToken.mutationOptions({
      meta: { errorMessage: `Could not create a token for ${worker.name}` },
      onSuccess() {
        popover.hide();
        tokenPopover.show();
        queryClient.invalidateQueries({ queryKey: q.workers.key() });
      },
    }),
  );

  return (
    <>
      <Button popoverTarget={popover.id} {...props} />
      <Dialog id={popover.id}>
        <DialogHeader>New token for {worker.name}?</DialogHeader>
        <DialogBody>
          The current token stops working. Restart the worker with the new one.
        </DialogBody>
        <DialogFooter>
          <DialogClose>Keep token</DialogClose>
          <Button
            variant="solid"
            disabled={regenerate.isPending}
            onClick={() => regenerate.mutate({ id: worker.id })}
          >
            Create new token
          </Button>
        </DialogFooter>
      </Dialog>
      <WorkerTokenDialog id={tokenPopover.id} token={regenerate.data?.token} />
    </>
  );
}
