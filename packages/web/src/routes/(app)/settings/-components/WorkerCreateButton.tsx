import { useMutation } from "@tanstack/react-query";
import type { ComponentProps } from "react";
import type { Button } from "@/components/Button";
import { PopoverButton } from "@/components/PopoverButton";
import { usePopover } from "@/hooks/usePopover";
import { q } from "@/orpc";
import { m } from "@/paraglide/messages.js";
import { WorkerForm } from "./WorkerForm";
import { WorkerTokenDialog } from "./WorkerTokenDialog";

export function WorkerCreateButton(props: ComponentProps<typeof Button>) {
  const popover = usePopover();
  const tokenPopover = usePopover();
  const create = useMutation(
    q.workers.create.mutationOptions({
      meta: {
        errorMessage: m.workerCreateError(),
        invalidates: [q.workers.key()],
      },
      onSuccess() {
        popover.hide();
        tokenPopover.show();
      },
    }),
  );

  return (
    <>
      <PopoverButton
        dialog={popover}
        dialogTitle={m.workerAdd()}
        dialogContent={
          <WorkerForm
            submitLabel={m.workerAdd()}
            onSubmit={(value) => create.mutateAsync(value)}
          />
        }
        {...props}
      />
      <WorkerTokenDialog id={tokenPopover.id} token={create.data?.token} />
    </>
  );
}
