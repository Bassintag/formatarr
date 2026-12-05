import type { ComponentProps } from "react";
import { useFieldContext } from "@/lib/formContext";
import { Input } from "../Input";
import { withField } from "./FormField";

function FormNumberInput(props: ComponentProps<typeof Input>) {
  const field = useFieldContext<number>();

  return (
    <Input
      type="number"
      value={Number.isNaN(field.state.value) ? "" : field.state.value}
      onChange={(e) => field.handleChange(e.target.valueAsNumber)}
      onBlur={field.handleBlur}
      {...props}
    />
  );
}

export const FormNumberInputField = withField(FormNumberInput);
