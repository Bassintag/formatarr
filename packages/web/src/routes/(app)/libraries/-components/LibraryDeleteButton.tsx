import type { Library } from "@formatarr/contract";
import { useMutation } from "@tanstack/react-query";
import type { ComponentProps } from "react";
import { Button } from "@/components/Button";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { usePopover } from "@/hooks/usePopover";
import { queryClient } from "@/lib/query";
import { q } from "@/orpc";
import { m } from "@/paraglide/messages.js";
import { getLibraryTotal } from "../-lib/library";

export function LibraryDeleteButton({
  library,
  ...props
}: ComponentProps<typeof Button> & {
  library: Library;
}) {
  const popover = usePopover();
  const remove = useMutation(
    q.libraries.remove.mutationOptions({
      meta: { errorMessage: m.commonCouldNotDelete({ name: library.name }) },
      onSuccess() {
        popover.hide();
        queryClient.invalidateQueries({
          queryKey: q.libraries.list.key(),
        });
      },
    }),
  );

  const total = getLibraryTotal(library);

  return (
    <>
      <Button popoverTarget={popover.id} {...props} />
      <ConfirmDialog
        id={popover.id}
        title={m.libraryDeleteTitle({ name: library.name })}
        cancelLabel={m.libraryKeep()}
        confirmLabel={m.libraryDelete()}
        pending={remove.isPending}
        onConfirm={() => remove.mutate({ id: library.id })}
      >
        {m.libraryDeleteBody({ count: total })}
      </ConfirmDialog>
    </>
  );
}
