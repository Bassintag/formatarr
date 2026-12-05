import { createFormHook } from "@tanstack/react-form";
import { Form } from "@/components/form/Form";
import { FormDialog } from "@/components/form/FormDialog";
import { FormField } from "@/components/form/FormField";
import { FormInput, FormInputField } from "@/components/form/FormInput";
import { FormNumberInputField } from "@/components/form/FormNumberInput";
import { FormSelect } from "@/components/form/FormSelect";
import { FormSubmitButton } from "@/components/form/FormSubmitButton";
import { FormSwitch, FormSwitchField } from "@/components/form/FormSwitch";
import { fieldContext, formContext } from "@/lib/formContext";

export const { useAppForm, withForm, useTypedAppFormContext, extendForm } =
  createFormHook({
    fieldContext,
    formContext,

    fieldComponents: {
      Root: FormField,

      Input: FormInput,
      InputField: FormInputField,

      NumberInputField: FormNumberInputField,

      Select: FormSelect,

      Switch: FormSwitch,
      SwitchField: FormSwitchField,
    },
    formComponents: {
      Root: Form,

      Dialog: FormDialog,

      SubmitButton: FormSubmitButton,
    },
  });

export function submitThenReset<TValue>(
  onSubmit: (value: TValue) => Promise<unknown>,
) {
  return async ({
    value,
    formApi,
  }: {
    value: TValue;
    formApi: { reset(): void };
  }) => {
    await onSubmit(value);
    formApi.reset();
  };
}
