import type { PropsWithChildren, ReactNode } from "react";
import { m } from "@/paraglide/messages";
import { DialogBody, DialogClose, DialogFooter } from "../Dialog";
import { Form } from "./Form";
import { FormSubmitButton } from "./FormSubmitButton";

export function FormDialog({
  submitLabel,
  children,
}: PropsWithChildren & { submitLabel: ReactNode }) {
  return (
    <Form className="flex min-h-0 flex-col">
      <DialogBody>{children}</DialogBody>
      <DialogFooter>
        <DialogClose>{m.commonCancel()}</DialogClose>
        <FormSubmitButton>{submitLabel}</FormSubmitButton>
      </DialogFooter>
    </Form>
  );
}
