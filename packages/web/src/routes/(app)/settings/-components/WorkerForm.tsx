import type { WorkerCreate } from "@formatarr/contract";
import type { ReactNode } from "react";
import { DialogBody, DialogClose, DialogFooter } from "@/components/Dialog";
import { useAppForm } from "@/lib/form";
import { workerFormOptions } from "../-lib/workerForm";

export function WorkerForm({
  defaultValues = workerFormOptions.defaultValues,
  submitLabel,
  onSubmit,
}: {
  defaultValues?: WorkerCreate;
  submitLabel: ReactNode;
  onSubmit(value: WorkerCreate): Promise<unknown>;
}) {
  const form = useAppForm({
    ...workerFormOptions,
    defaultValues,
    async onSubmit({ value, formApi }) {
      await onSubmit(value);
      formApi.reset();
    },
  });

  return (
    <form.AppForm>
      <form.Root className="flex min-h-0 flex-col">
        <DialogBody>
          <form.AppField name="name">
            {(field) => (
              <field.Root label="Name">
                <field.Input placeholder="nas-gpu" />
              </field.Root>
            )}
          </form.AppField>
        </DialogBody>
        <DialogFooter>
          <DialogClose>Cancel</DialogClose>
          <form.SubmitButton>{submitLabel}</form.SubmitButton>
        </DialogFooter>
      </form.Root>
    </form.AppForm>
  );
}
