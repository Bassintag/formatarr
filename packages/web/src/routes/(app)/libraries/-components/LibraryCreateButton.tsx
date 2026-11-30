import { useMutation } from "@tanstack/react-query";
import type { ComponentProps } from "react";
import { Button } from "@/components/Button";
import { Dialog, DialogHeader } from "@/components/Dialog";
import { usePopover } from "@/hooks/usePopover";
import { queryClient } from "@/lib/query";
import { q } from "@/orpc";
import { m } from "@/paraglide/messages.js";
import { LibraryForm } from "./LibraryForm";

export function LibraryCreateButton(props: ComponentProps<typeof Button>) {
  const popover = usePopover();
  const create = useMutation(
    q.libraries.create.mutationOptions({
      meta: { errorMessage: m.libraryCreateError() },
      onSuccess() {
        popover.hide();
        queryClient.invalidateQueries({
          queryKey: q.libraries.list.key(),
        });
      },
    }),
  );

  return (
    <>
      <Button popoverTarget={popover.id} {...props} />
      <Dialog id={popover.id}>
        <DialogHeader>{m.libraryAdd()}</DialogHeader>
        <LibraryForm
          submitLabel={m.libraryCreate()}
          onSubmit={(value) => create.mutateAsync(value)}
        />
      </Dialog>
    </>
  );
}
