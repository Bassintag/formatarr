import type { Worker } from "@formatarr/contract";
import { useMutation } from "@tanstack/react-query";
import type { ComponentProps } from "react";
import { Button } from "@/components/Button";
import { ConfirmDialog } from "@/components/ConfirmDialog";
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
      <ConfirmDialog
        id={popover.id}
        title={m.commonDeleteTitle({ name: worker.name })}
        cancelLabel={m.workerKeep()}
        confirmLabel={m.workerDelete()}
        pending={remove.isPending}
        onConfirm={() => remove.mutate({ id: worker.id })}
      >
        {m.workerDeleteBody()}
      </ConfirmDialog>
    </>
  );
}
