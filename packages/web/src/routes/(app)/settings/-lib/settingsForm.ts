import { type SettingsInput, SettingsInputSchema } from "@formatarr/contract";
import { formOptions } from "@tanstack/react-form";

const defaultValues: Pick<SettingsInput, "jobs"> = {
  jobs: { maxRetries: 2, timeoutSeconds: 60 },
};

export const settingsFormOptions = formOptions({
  defaultValues,
  validators: {
    onSubmit: SettingsInputSchema.pick({ jobs: true }),
  },
});
