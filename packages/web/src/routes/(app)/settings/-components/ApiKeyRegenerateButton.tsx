import { useMutation } from "@tanstack/react-query";
import type { ComponentProps } from "react";
import { Button } from "@/components/Button";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { usePopover } from "@/hooks/usePopover";
import { q } from "@/orpc";
import { m } from "@/paraglide/messages.js";

export function ApiKeyRegenerateButton(props: ComponentProps<typeof Button>) {
  const popover = usePopover();
  const regenerate = useMutation(
    q.settings.regenerateApiKey.mutationOptions({
      meta: {
        errorMessage: m.apiKeyRegenerateError(),
        invalidates: [q.settings.key()],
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
        title={m.apiKeyRegenerateTitle()}
        cancelLabel={m.apiKeyKeep()}
        confirmLabel={m.apiKeyRegenerateConfirm()}
        pending={regenerate.isPending}
        onConfirm={() => regenerate.mutate()}
      >
        {m.apiKeyRegenerateBody()}
      </ConfirmDialog>
    </>
  );
}
