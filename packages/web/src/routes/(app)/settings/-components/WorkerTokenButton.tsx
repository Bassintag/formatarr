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
import { m } from "@/paraglide/messages.js";
import { WorkerTokenDialog } from "./WorkerTokenDialog";

export function WorkerTokenButton({
  worker,
  ...props
}: ComponentProps<typeof Button> & { worker: Worker }) {
  const popover = usePopover();
  const tokenPopover = usePopover();
  const regenerate = useMutation(
    q.workers.regenerateToken.mutationOptions({
      meta: { errorMessage: m.workerTokenError({ name: worker.name }) },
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
        <DialogHeader>
          {m.workerTokenRegenerateTitle({ name: worker.name })}
        </DialogHeader>
        <DialogBody>{m.workerTokenRegenerateBody()}</DialogBody>
        <DialogFooter>
          <DialogClose>{m.workerTokenKeep()}</DialogClose>
          <Button
            variant="solid"
            disabled={regenerate.isPending}
            onClick={() => regenerate.mutate({ id: worker.id })}
          >
            {m.workerTokenCreate()}
          </Button>
        </DialogFooter>
      </Dialog>
      <WorkerTokenDialog id={tokenPopover.id} token={regenerate.data?.token} />
    </>
  );
}
