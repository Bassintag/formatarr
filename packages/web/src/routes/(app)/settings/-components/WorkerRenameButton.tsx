import type { Worker } from "@formatarr/contract";
import { useMutation } from "@tanstack/react-query";
import type { ComponentProps } from "react";
import type { Button } from "@/components/Button";
import { PopoverButton } from "@/components/PopoverButton";
import { usePopover } from "@/hooks/usePopover";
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
      meta: {
        errorMessage: m.workerRenameError({ name: worker.name }),
        invalidates: [q.workers.key()],
      },
      onSuccess() {
        popover.hide();
      },
    }),
  );

  return (
    <PopoverButton
      dialog={popover}
      dialogTitle={m.workerRenameTitle()}
      dialogContent={
        <WorkerForm
          defaultValues={{ name: worker.name }}
          submitLabel={m.workerRenameTitle()}
          onSubmit={(value) => update.mutateAsync({ id: worker.id, ...value })}
        />
      }
      {...props}
    />
  );
}
