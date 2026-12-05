import type { ComponentProps } from "react";
import { useFieldContext } from "@/lib/formContext";
import { FieldLabel } from "../Field";
import { Switch } from "../Switch";
import { FormField } from "./FormField";

export function FormSwitch(props: ComponentProps<typeof Switch>) {
  const field = useFieldContext<boolean>();

  return (
    <Switch
      checked={field.state.value}
      onCheckedChange={(e) => field.handleChange(e)}
      onBlur={field.handleBlur}
      {...props}
    />
  );
}

export function FormSwitchField({
  label,
  ...props
}: ComponentProps<typeof FormSwitch> &
  Pick<ComponentProps<typeof FormField>, "label">) {
  return (
    <FormField>
      <FieldLabel className="flex min-h-11 items-center gap-4 self-start">
        <FormSwitch {...props} />
        {label}
      </FieldLabel>
    </FormField>
  );
}
