import type { Integration } from "@formatarr/contract";
import { useMutation } from "@tanstack/react-query";
import type { ComponentProps } from "react";
import { Button } from "@/components/Button";
import { Dialog, DialogHeader } from "@/components/Dialog";
import { usePopover } from "@/hooks/usePopover";
import { queryClient } from "@/lib/query";
import { q } from "@/orpc";
import { m } from "@/paraglide/messages.js";
import { IntegrationForm } from "./IntegrationForm";

export function IntegrationUpdateButton({
  integration,
  ...props
}: ComponentProps<typeof Button> & { integration: Integration }) {
  const popover = usePopover();
  const update = useMutation(
    q.integrations.update.mutationOptions({
      meta: {
        errorMessage: m.commonCouldNotSave({ name: integration.name }),
      },
      onSuccess() {
        popover.hide();
        return queryClient.invalidateQueries({
          queryKey: q.integrations.key(),
        });
      },
    }),
  );

  return (
    <>
      <Button popoverTarget={popover.id} {...props} />
      <Dialog id={popover.id}>
        <DialogHeader>{m.integrationEdit()}</DialogHeader>
        <IntegrationForm
          integration={integration}
          submitLabel={m.integrationSave()}
          onSubmit={({ apiKey, ...value }) =>
            update.mutateAsync({
              id: integration.id,
              apiKey: apiKey || undefined,
              ...value,
            })
          }
        />
      </Dialog>
    </>
  );
}
