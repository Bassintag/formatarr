import type { Worker } from "@formatarr/contract";
import { useMutation } from "@tanstack/react-query";
import type { ComponentProps } from "react";
import { Button } from "@/components/Button";
import { ConfirmDialog } from "@/components/ConfirmDialog";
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
      <ConfirmDialog
        id={popover.id}
        title={m.workerTokenRegenerateTitle({ name: worker.name })}
        cancelLabel={m.workerTokenKeep()}
        confirmLabel={m.workerTokenCreate()}
        pending={regenerate.isPending}
        onConfirm={() => regenerate.mutate({ id: worker.id })}
      >
        {m.workerTokenRegenerateBody()}
      </ConfirmDialog>
      <WorkerTokenDialog id={tokenPopover.id} token={regenerate.data?.token} />
    </>
  );
}
