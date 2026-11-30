import type { Worker } from "@formatarr/contract";
import { useMutation } from "@tanstack/react-query";
import type { ComponentProps } from "react";
import { Button } from "@/components/Button";
import { Dialog, DialogHeader } from "@/components/Dialog";
import { usePopover } from "@/hooks/usePopover";
import { queryClient } from "@/lib/query";
import { q } from "@/orpc";
import { m } from "@/paraglide/messages.js";
import { WorkerForm } from "./WorkerForm";

export function WorkerRenameButton({
  worker,
  ...props
}: ComponentProps<typeof Button> & { worker: Worker }) {
  const popover = usePopover();
  const update = useMutation(
    q.workers.update.mutationOptions({
      meta: { errorMessage: m.workerRenameError({ name: worker.name }) },
      onSuccess() {
        popover.hide();
        return queryClient.invalidateQueries({ queryKey: q.workers.key() });
      },
    }),
  );

  return (
    <>
      <Button popoverTarget={popover.id} {...props} />
      <Dialog id={popover.id}>
        <DialogHeader>{m.workerRenameTitle()}</DialogHeader>
        <WorkerForm
          defaultValues={{ name: worker.name }}
          submitLabel={m.workerRenameTitle()}
          onSubmit={(value) => update.mutateAsync({ id: worker.id, ...value })}
        />
      </Dialog>
    </>
  );
}
