import type { Library } from "@formatarr/contract";
import { useMutation } from "@tanstack/react-query";
import type { ComponentProps } from "react";
import { Button } from "@/components/Button";
import { Dialog, DialogHeader } from "@/components/Dialog";
import { usePopover } from "@/hooks/usePopover";
import { queryClient } from "@/lib/query";
import { q } from "@/orpc";
import { LibraryForm } from "./LibraryForm";

export function LibraryUpdateButton({
  library,
  ...props
}: ComponentProps<typeof Button> & { library: Library }) {
  const popover = usePopover();
  const update = useMutation(
    q.libraries.update.mutationOptions({
      meta: { errorMessage: `Could not save ${library.name}` },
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
        <DialogHeader>Edit library</DialogHeader>
        <LibraryForm
          defaultValues={{ ...library, scanCron: library.scanCron ?? "" }}
          submitLabel="Edit library"
          onSubmit={(value) => update.mutateAsync({ id: library.id, ...value })}
        />
      </Dialog>
    </>
  );
}
