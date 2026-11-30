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

export function WorkerDeleteButton({
  worker,
  ...props
}: ComponentProps<typeof Button> & { worker: Worker }) {
  const popover = usePopover();
  const remove = useMutation(
    q.workers.remove.mutationOptions({
      meta: { errorMessage: `Could not delete ${worker.name}` },
      onSuccess() {
        popover.hide();
        queryClient.invalidateQueries({ queryKey: q.workers.key() });
      },
    }),
  );

  return (
    <>
      <Button popoverTarget={popover.id} {...props} />
      <Dialog id={popover.id}>
        <DialogHeader>Delete {worker.name}?</DialogHeader>
        <DialogBody>
          Its token stops working. Its past jobs are kept.
        </DialogBody>
        <DialogFooter>
          <DialogClose>Keep worker</DialogClose>
          <Button
            variant="solid"
            disabled={remove.isPending}
            onClick={() => remove.mutate({ id: worker.id })}
          >
            Delete worker
          </Button>
        </DialogFooter>
      </Dialog>
    </>
  );
}
