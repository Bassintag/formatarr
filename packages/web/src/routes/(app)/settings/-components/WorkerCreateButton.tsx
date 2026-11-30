import { useMutation } from "@tanstack/react-query";
import type { ComponentProps } from "react";
import { Button } from "@/components/Button";
import { Dialog, DialogHeader } from "@/components/Dialog";
import { usePopover } from "@/hooks/usePopover";
import { queryClient } from "@/lib/query";
import { q } from "@/orpc";
import { m } from "@/paraglide/messages.js";
import { WorkerForm } from "./WorkerForm";
import { WorkerTokenDialog } from "./WorkerTokenDialog";

export function WorkerCreateButton(props: ComponentProps<typeof Button>) {
  const popover = usePopover();
  const tokenPopover = usePopover();
  const create = useMutation(
    q.workers.create.mutationOptions({
      meta: { errorMessage: m.workerCreateError() },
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
        <DialogHeader>{m.workerAdd()}</DialogHeader>
        <WorkerForm
          submitLabel={m.workerAdd()}
          onSubmit={(value) => create.mutateAsync(value)}
        />
      </Dialog>
      <WorkerTokenDialog id={tokenPopover.id} token={create.data?.token} />
    </>
  );
}
