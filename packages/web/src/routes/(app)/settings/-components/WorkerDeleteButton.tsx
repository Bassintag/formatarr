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

export function WorkerDeleteButton({
  worker,
  ...props
}: ComponentProps<typeof Button> & { worker: Worker }) {
  const popover = usePopover();
  const remove = useMutation(
    q.workers.remove.mutationOptions({
      meta: { errorMessage: m.commonCouldNotDelete({ name: worker.name }) },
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
        <DialogHeader>
          {m.commonDeleteTitle({ name: worker.name })}
        </DialogHeader>
        <DialogBody>{m.workerDeleteBody()}</DialogBody>
        <DialogFooter>
          <DialogClose>{m.workerKeep()}</DialogClose>
          <Button
            variant="solid"
            disabled={remove.isPending}
            onClick={() => remove.mutate({ id: worker.id })}
          >
            {m.workerDelete()}
          </Button>
        </DialogFooter>
      </Dialog>
    </>
  );
}
