import type { Library } from "@formatarr/contract";
import { useMutation } from "@tanstack/react-query";
import type { ComponentProps } from "react";
import type { Button } from "@/components/Button";
import { PopoverButton } from "@/components/PopoverButton";
import { usePopover } from "@/hooks/usePopover";
import { q } from "@/orpc";
import { m } from "@/paraglide/messages.js";
import { withDefaultRules } from "../-lib/libraryForm";
import { LibraryForm } from "./LibraryForm";

export function LibraryUpdateButton({
  library,
  ...props
}: ComponentProps<typeof Button> & { library: Library }) {
  const popover = usePopover();
  const update = useMutation(
    q.libraries.update.mutationOptions({
      meta: {
        errorMessage: m.commonCouldNotSave({ name: library.name }),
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
      dialogTitle={m.libraryEdit()}
      dialogContent={
        <LibraryForm
          defaultValues={{
            ...library,
            scanCron: library.scanCron ?? "",
            rules: withDefaultRules(library.rules),
          }}
          submitLabel={m.libraryEdit()}
          onSubmit={(value) => update.mutateAsync({ id: library.id, ...value })}
        />
      }
      {...props}
    />
  );
}
