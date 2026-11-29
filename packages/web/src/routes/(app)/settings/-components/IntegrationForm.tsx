import type { Integration } from "@formatarr/contract";
import type { ReactNode } from "react";
import { DialogBody, DialogClose, DialogFooter } from "@/components/Dialog";
import { FieldDescription } from "@/components/Field";
import {
  SelectItem,
  SelectPopup,
  SelectTrigger,
  SelectValue,
} from "@/components/Select";
import { useAppForm } from "@/lib/form";
import {
  IntegrationEditSchema,
  type IntegrationFormValues,
  integrationFormOptions,
  integrationTypeLabels,
} from "../-lib/integrationForm";

const typeItems = Object.entries(integrationTypeLabels).map(
  ([value, label]) => ({ value, label }),
);

export function IntegrationForm({
  integration,
  submitLabel,
  onSubmit,
}: {
  integration?: Integration;
  submitLabel: ReactNode;
  onSubmit(value: IntegrationFormValues): Promise<unknown>;
}) {
  const form = useAppForm({
    ...integrationFormOptions,
    ...(integration && {
      defaultValues: { ...integration, apiKey: "" },
      validators: { onSubmit: IntegrationEditSchema },
    }),
    async onSubmit({ value, formApi }) {
      await onSubmit(value);
      formApi.reset();
    },
  });

  return (
    <form.AppForm>
      <form.Root className="flex min-h-0 flex-col">
        <DialogBody>
          <form.AppField name="type">
            {(field) => (
              <field.Root label="Type">
                <field.Select items={typeItems}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectPopup>
                    {typeItems.map((item) => (
                      <SelectItem key={item.value} value={item.value}>
                        {item.label}
                      </SelectItem>
                    ))}
                  </SelectPopup>
                </field.Select>
              </field.Root>
            )}
          </form.AppField>
          <form.AppField name="name">
            {(field) => (
              <field.Root label="Name">
                <field.Input placeholder="Radarr" />
              </field.Root>
            )}
          </form.AppField>
          <form.AppField name="baseUrl">
            {(field) => (
              <field.Root label="Base URL">
                <field.Input type="url" placeholder="http://radarr:7878" />
              </field.Root>
            )}
          </form.AppField>
          <form.AppField name="apiKey">
            {(field) => (
              <field.Root label="API key">
                <field.Input
                  type="password"
                  autoComplete="off"
                  placeholder={integration?.apiKey}
                />
                {integration && (
                  <FieldDescription>
                    Leave empty to keep the current key
                  </FieldDescription>
                )}
              </field.Root>
            )}
          </form.AppField>
          <form.AppField name="enabled">
            {(field) => <field.SwitchField label="Enabled" />}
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
