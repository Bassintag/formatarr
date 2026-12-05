import { LibraryCreateSchema } from "@formatarr/contract";
import { formOptions } from "@tanstack/react-form";
import type z from "zod";

const Schema = LibraryCreateSchema.required({ rules: true });

export type LibraryFormValues = z.input<typeof Schema>;

const defaultValues: LibraryFormValues = {
  name: "",
  path: "",
  enabled: true,
  scanCron: "",
  watch: true,
  integrations: [],
  rules: [
    { type: "container", enabled: false, value: "mkv" },
    { type: "videoCodec", enabled: false, value: "hevc" },
    { type: "maxResolution", enabled: false, value: 1080 },
    { type: "maxBitrate", enabled: false, value: 10_000_000 },
    { type: "audioCodec", enabled: false, value: "eac3" },
    { type: "audioChannels", enabled: false, value: 2 },
    { type: "subtitleLanguages", enabled: false, value: [] },
  ],
};

export function withDefaultRules(
  rules: LibraryFormValues["rules"],
): LibraryFormValues["rules"] {
  return defaultValues.rules.map(
    (rule) => rules.find(({ type }) => type === rule.type) ?? rule,
  );
}

export const libraryFormOptions = formOptions({
  defaultValues,
  validators: {
    onSubmit: Schema,
  },
});
