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

export function ApiKeyRegenerateButton(props: ComponentProps<typeof Button>) {
  const popover = usePopover();
  const regenerate = useMutation(
    q.settings.regenerateApiKey.mutationOptions({
      meta: { errorMessage: "Could not regenerate the API key" },
      onSuccess() {
        popover.hide();
        return queryClient.invalidateQueries({ queryKey: q.settings.key() });
      },
    }),
  );

  return (
    <>
      <Button popoverTarget={popover.id} {...props} />
      <Dialog id={popover.id}>
        <DialogHeader>Regenerate API key?</DialogHeader>
        <DialogBody>
          The current key stops working. Update every tool that uses it.
        </DialogBody>
        <DialogFooter>
          <DialogClose>Keep key</DialogClose>
          <Button
            variant="solid"
            disabled={regenerate.isPending}
            onClick={() => regenerate.mutate()}
          >
            Regenerate key
          </Button>
        </DialogFooter>
      </Dialog>
    </>
  );
}
