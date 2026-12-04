import type { ComponentProps } from "react";
import { useFieldContext } from "@/lib/formContext";
import { Select } from "../Select";

export function FormSelect(props: ComponentProps<typeof Select>) {
  const field = useFieldContext<unknown>();

  return (
    <Select
      value={field.state.value}
      onValueChange={(value) => field.handleChange(value)}
      {...props}
    />
  );
}
