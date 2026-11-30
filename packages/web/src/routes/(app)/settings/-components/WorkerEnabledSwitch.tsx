import type { Worker } from "@formatarr/contract";
import { useMutation } from "@tanstack/react-query";
import type { ComponentProps } from "react";
import { Switch } from "@/components/Switch";
import { queryClient } from "@/lib/query";
import { q } from "@/orpc";
import { m } from "@/paraglide/messages.js";

export function WorkerEnabledSwitch({
  worker,
  ...props
}: ComponentProps<typeof Switch> & { worker: Worker }) {
  const update = useMutation(
    q.workers.update.mutationOptions({
      meta: { errorMessage: m.commonCouldNotUpdate({ name: worker.name }) },
      onSuccess() {
        return queryClient.invalidateQueries({ queryKey: q.workers.key() });
      },
    }),
  );

  return (
    <Switch
      checked={worker.enabled}
      disabled={update.isPending}
      onCheckedChange={(enabled) => update.mutate({ id: worker.id, enabled })}
      aria-label={m.commonEnable({ name: worker.name })}
      {...props}
    />
  );
}
