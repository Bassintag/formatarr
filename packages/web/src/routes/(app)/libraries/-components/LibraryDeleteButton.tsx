import type { Library } from "@formatarr/contract";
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
import { formatNumber } from "@/lib/format";
import { queryClient } from "@/lib/query";
import { q } from "@/orpc";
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
      meta: { errorMessage: `Could not delete ${library.name}` },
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
      <Dialog id={popover.id}>
        <DialogHeader>Delete {library.name} ?</DialogHeader>
        <DialogBody className="font-sans text-body">
          Its {formatNumber(total)} files and their jobs are removed from
          Formatarr. Nothing is deleted from your disk
        </DialogBody>
        <DialogFooter>
          <DialogClose>Keep library</DialogClose>
          <Button
            variant="solid"
            disabled={remove.isPending}
            onClick={() => remove.mutate({ id: library.id })}
          >
            Delete library
          </Button>
        </DialogFooter>
      </Dialog>
    </>
  );
}
