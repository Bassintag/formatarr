import type { WorkerCreate } from "@formatarr/contract";
import type { ReactNode } from "react";
import { submitThenReset, useAppForm } from "@/lib/form";
import { m } from "@/paraglide/messages.js";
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
    onSubmit: submitThenReset(onSubmit),
  });

  return (
    <form.AppForm>
      <form.Dialog submitLabel={submitLabel}>
        <form.AppField name="name">
          {(field) => (
            <field.Root label={m.commonName()}>
              <field.Input placeholder="nas-gpu" />
            </field.Root>
          )}
        </form.AppField>
      </form.Dialog>
    </form.AppForm>
  );
}
