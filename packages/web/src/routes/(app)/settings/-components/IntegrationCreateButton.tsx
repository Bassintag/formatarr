import { useMutation } from "@tanstack/react-query";
import type { ComponentProps } from "react";
import { Button } from "@/components/Button";
import { Dialog, DialogHeader } from "@/components/Dialog";
import { usePopover } from "@/hooks/usePopover";
import { queryClient } from "@/lib/query";
import { q } from "@/orpc";
import { m } from "@/paraglide/messages.js";
import { IntegrationForm } from "./IntegrationForm";

export function IntegrationCreateButton(props: ComponentProps<typeof Button>) {
  const popover = usePopover();
  const create = useMutation(
    q.integrations.create.mutationOptions({
      meta: { errorMessage: m.integrationCreateError() },
      onSuccess() {
        popover.hide();
        queryClient.invalidateQueries({ queryKey: q.integrations.key() });
      },
    }),
  );

  return (
    <>
      <Button popoverTarget={popover.id} {...props} />
      <Dialog id={popover.id}>
        <DialogHeader>{m.integrationAdd()}</DialogHeader>
        <IntegrationForm
          submitLabel={m.integrationAdd()}
          onSubmit={(value) => create.mutateAsync(value)}
        />
      </Dialog>
    </>
  );
}
