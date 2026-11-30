import { useMutation } from "@tanstack/react-query";
import type { ComponentProps } from "react";
import { Button } from "@/components/Button";
import { Dialog, DialogHeader } from "@/components/Dialog";
import { usePopover } from "@/hooks/usePopover";
import { queryClient } from "@/lib/query";
import { q } from "@/orpc";
import { IntegrationForm } from "./IntegrationForm";

export function IntegrationCreateButton(props: ComponentProps<typeof Button>) {
  const popover = usePopover();
  const create = useMutation(
    q.integrations.create.mutationOptions({
      meta: { errorMessage: "Could not add the integration" },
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
        <DialogHeader>Add integration</DialogHeader>
        <IntegrationForm
          submitLabel="Add integration"
          onSubmit={(value) => create.mutateAsync(value)}
        />
      </Dialog>
    </>
  );
}
