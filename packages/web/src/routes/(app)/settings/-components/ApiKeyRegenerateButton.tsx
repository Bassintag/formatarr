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
import { m } from "@/paraglide/messages.js";

export function ApiKeyRegenerateButton(props: ComponentProps<typeof Button>) {
  const popover = usePopover();
  const regenerate = useMutation(
    q.settings.regenerateApiKey.mutationOptions({
      meta: { errorMessage: m.apiKeyRegenerateError() },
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
        <DialogHeader>{m.apiKeyRegenerateTitle()}</DialogHeader>
        <DialogBody>{m.apiKeyRegenerateBody()}</DialogBody>
        <DialogFooter>
          <DialogClose>{m.apiKeyKeep()}</DialogClose>
          <Button
            variant="solid"
            disabled={regenerate.isPending}
            onClick={() => regenerate.mutate()}
          >
            {m.apiKeyRegenerateConfirm()}
          </Button>
        </DialogFooter>
      </Dialog>
    </>
  );
}
