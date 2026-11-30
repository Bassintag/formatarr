import type { Integration } from "@formatarr/contract";
import { useMutation } from "@tanstack/react-query";
import type { ComponentProps } from "react";
import { Switch } from "@/components/Switch";
import { queryClient } from "@/lib/query";
import { q } from "@/orpc";
import { m } from "@/paraglide/messages.js";

export function IntegrationEnabledSwitch({
  integration,
  ...props
}: ComponentProps<typeof Switch> & { integration: Integration }) {
  const update = useMutation(
    q.integrations.update.mutationOptions({
      meta: {
        errorMessage: m.commonCouldNotUpdate({ name: integration.name }),
      },
      onSuccess() {
        return queryClient.invalidateQueries({
          queryKey: q.integrations.key(),
        });
      },
    }),
  );

  return (
    <Switch
      checked={integration.enabled}
      disabled={update.isPending}
      onCheckedChange={(enabled) =>
        update.mutate({ id: integration.id, enabled })
      }
      aria-label={m.commonEnable({ name: integration.name })}
      {...props}
    />
  );
}
