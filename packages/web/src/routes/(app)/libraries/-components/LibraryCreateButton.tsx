import { useMutation } from "@tanstack/react-query";
import type { ComponentProps } from "react";
import type { Button } from "@/components/Button";
import { PopoverButton } from "@/components/PopoverButton";
import { usePopover } from "@/hooks/usePopover";
import { q } from "@/orpc";
import { m } from "@/paraglide/messages.js";
import { LibraryForm } from "./LibraryForm";

export function LibraryCreateButton(props: ComponentProps<typeof Button>) {
  const popover = usePopover();
  const create = useMutation(
    q.libraries.create.mutationOptions({
      meta: {
        errorMessage: m.libraryCreateError(),
        invalidates: [q.libraries.key()],
      },
      onSuccess() {
        popover.hide();
      },
    }),
  );

  return (
    <PopoverButton
      dialog={popover}
      dialogTitle={m.libraryAdd()}
      dialogContent={
        <LibraryForm
          submitLabel={m.libraryCreate()}
          onSubmit={(value) => create.mutateAsync(value)}
        />
      }
      {...props}
    />
  );
}
