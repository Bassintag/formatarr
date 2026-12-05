import { useSelector } from "@tanstack/react-form";
import type { ComponentProps, ReactNode } from "react";
import { useFieldContext } from "@/lib/formContext";
import { Field, FieldError, FieldLabel } from "../Field";

export function FormField({
  label,
  children,
  ...props
}: ComponentProps<typeof Field> & {
  label?: ReactNode;
}) {
  const field = useFieldContext();
  const { error, ...fieldProps } = useSelector(field.store, (state) => ({
    touched: state.meta.isTouched,
    dirty: state.meta.isDirty,
    invalid: !state.meta.isValid,
    error: state.meta.errors.at(0)?.message,
  }));

  return (
    <Field {...fieldProps} {...props}>
      {label && <FieldLabel>{label}</FieldLabel>}
      {children}
      {error && <FieldError match>{error}</FieldError>}
    </Field>
  );
}

export function withField<P extends object>(
  Component: (props: P) => ReactNode,
) {
  return function FieldComponent({
    label,
    ...props
  }: P & Pick<ComponentProps<typeof FormField>, "label">) {
    return (
      <FormField label={label}>
        <Component {...(props as P)} />
      </FormField>
    );
  };
}
