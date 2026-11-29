import {
  IntegrationCreateSchema,
  type IntegrationType,
} from "@formatarr/contract";
import { formOptions } from "@tanstack/react-form";
import z from "zod";

export const integrationTypeLabels: Record<IntegrationType, string> = {
  radarr: "Radarr",
  sonarr: "Sonarr",
};

export const IntegrationEditSchema = IntegrationCreateSchema.extend({
  apiKey: z.string(),
});

export type IntegrationFormValues = z.input<typeof IntegrationCreateSchema>;

const defaultValues: IntegrationFormValues = {
  type: "radarr",
  name: "",
  baseUrl: "",
  apiKey: "",
  enabled: true,
};

export const integrationFormOptions = formOptions({
  defaultValues,
  validators: {
    onSubmit: IntegrationCreateSchema,
  },
});
