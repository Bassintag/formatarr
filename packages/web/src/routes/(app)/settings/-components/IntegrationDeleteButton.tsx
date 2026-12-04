import type { Integration } from "@formatarr/contract";
import { useMutation } from "@tanstack/react-query";
import type { ComponentProps } from "react";
import { Button } from "@/components/Button";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { usePopover } from "@/hooks/usePopover";
import { q } from "@/orpc";
import { m } from "@/paraglide/messages.js";
import { integrationTypeLabels } from "../-lib/integrationForm";

export function IntegrationDeleteButton({
  integration,
  ...props
}: ComponentProps<typeof Button> & { integration: Integration }) {
  const popover = usePopover();
  const remove = useMutation(
    q.integrations.remove.mutationOptions({
      meta: {
        errorMessage: m.commonCouldNotDelete({ name: integration.name }),
        invalidates: [q.integrations.key(), q.libraries.key()],
      },
      onSuccess() {
        popover.hide();
      },
    }),
  );

  return (
    <>
      <Button popoverTarget={popover.id} {...props} />
      <ConfirmDialog
        id={popover.id}
        title={m.commonDeleteTitle({ name: integration.name })}
        cancelLabel={m.integrationKeep()}
        confirmLabel={m.integrationDelete()}
        pending={remove.isPending}
        onConfirm={() => remove.mutate({ id: integration.id })}
      >
        {m.integrationDeleteBody({
          type: integrationTypeLabels[integration.type],
        })}
      </ConfirmDialog>
    </>
  );
}
