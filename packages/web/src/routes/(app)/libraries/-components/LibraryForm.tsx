import type { ReactNode } from "react";
import { FieldDescription } from "@/components/Field";
import { submitThenReset, useAppForm } from "@/lib/form";
import { m } from "@/paraglide/messages.js";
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
    onSubmit: submitThenReset(onSubmit),
  });

  return (
    <form.AppForm>
      <form.Dialog submitLabel={submitLabel}>
        <form.AppField name="name">
          {(field) => <field.InputField label={m.commonName()} />}
        </form.AppField>
        <form.AppField name="path">
          {(field) => <field.InputField label={m.libraryPath()} />}
        </form.AppField>
        <form.AppField name="enabled">
          {(field) => <field.SwitchField label={m.commonEnabled()} />}
        </form.AppField>
        <form.AppField name="scanCron">
          {(field) => (
            <field.Root label={m.librarySchedule()}>
              <field.Input placeholder="0 3 * * *" />
              <FieldDescription>{m.libraryScheduleHint()}</FieldDescription>
            </field.Root>
          )}
        </form.AppField>
        <form.AppField name="watch">
          {(field) => (
            <field.SwitchField
              label={
                <span>
                  {m.libraryWatch()}
                  <FieldDescription className="block" render={<span />}>
                    {m.libraryWatchHint()}
                  </FieldDescription>
                </span>
              }
            />
          )}
        </form.AppField>
        <LibraryIntegrationsField />
        <LibraryRulesField form={form} />
      </form.Dialog>
    </form.AppForm>
  );
}
