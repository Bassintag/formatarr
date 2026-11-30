import type { Integration } from "@formatarr/contract";
import { useMutation } from "@tanstack/react-query";
import type { ComponentProps } from "react";
import { Button } from "@/components/Button";
import {
  Dialog,
  DialogBody,
  DialogClose,
  DialogFooter,
  DialogHeader,
} from "@/components/Dialog";
import { usePopover } from "@/hooks/usePopover";
import { queryClient } from "@/lib/query";
import { q } from "@/orpc";
import { integrationTypeLabels } from "../-lib/integrationForm";

export function IntegrationDeleteButton({
  integration,
  ...props
}: ComponentProps<typeof Button> & { integration: Integration }) {
  const popover = usePopover();
  const remove = useMutation(
    q.integrations.remove.mutationOptions({
      meta: { errorMessage: `Could not delete ${integration.name}` },
      onSuccess() {
        popover.hide();
        queryClient.invalidateQueries({ queryKey: q.integrations.key() });
        queryClient.invalidateQueries({ queryKey: q.libraries.key() });
      },
    }),
  );

  return (
    <>
      <Button popoverTarget={popover.id} {...props} />
      <Dialog id={popover.id}>
        <DialogHeader>Delete {integration.name}?</DialogHeader>
        <DialogBody>
          Libraries linked to it no longer trigger a rescan. Nothing changes in{" "}
          {integrationTypeLabels[integration.type]}.
        </DialogBody>
        <DialogFooter>
          <DialogClose>Keep integration</DialogClose>
          <Button
            variant="solid"
            disabled={remove.isPending}
            onClick={() => remove.mutate({ id: integration.id })}
          >
            Delete integration
          </Button>
        </DialogFooter>
      </Dialog>
    </>
  );
}
