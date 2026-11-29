import type { ReactNode } from "react";
import { DialogBody, DialogClose, DialogFooter } from "@/components/Dialog";
import { FieldDescription } from "@/components/Field";
import { useAppForm } from "@/lib/form";
import {
  type LibraryFormValues,
  libraryFormOptions,
} from "../-lib/libraryForm";
import { LibraryIntegrationsField } from "./LibraryIntegrationsField";
import { LibraryRulesField } from "./LibraryRulesField";

export function LibraryForm({
  defaultValues = libraryFormOptions.defaultValues,
  submitLabel,
  onSubmit,
}: {
  defaultValues?: LibraryFormValues;
  submitLabel: ReactNode;
  onSubmit(value: LibraryFormValues): Promise<unknown>;
}) {
  const form = useAppForm({
    ...libraryFormOptions,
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
            {(field) => <field.InputField label="Name" />}
          </form.AppField>
          <form.AppField name="path">
            {(field) => <field.InputField label="Folder path" />}
          </form.AppField>
          <form.AppField name="enabled">
            {(field) => <field.SwitchField label="Enabled" />}
          </form.AppField>
          <form.AppField name="scanCron">
            {(field) => (
              <field.Root label="Scan schedule">
                <field.Input placeholder="0 3 * * *" />
                <FieldDescription>
                  Cron expression. Leave empty to scan manually.
                </FieldDescription>
              </field.Root>
            )}
          </form.AppField>
          <form.AppField name="watch">
            {(field) => (
              <field.SwitchField
                label={
                  <span>
                    Watch folder
                    <FieldDescription className="block" render={<span />}>
                      Scan when files change
                    </FieldDescription>
                  </span>
                }
              />
            )}
          </form.AppField>
          <LibraryIntegrationsField />
          <LibraryRulesField form={form} />
        </DialogBody>
        <DialogFooter>
          <DialogClose>Cancel</DialogClose>
          <form.SubmitButton>{submitLabel}</form.SubmitButton>
        </DialogFooter>
      </form.Root>
    </form.AppForm>
  );
}
