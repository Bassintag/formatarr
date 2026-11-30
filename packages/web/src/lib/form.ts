import { createFormHook, createFormHookContexts } from "@tanstack/react-form";
import { Form } from "@/components/form/Form";
import { FormField } from "@/components/form/FormField";
import { FormInput, FormInputField } from "@/components/form/FormInput";
import {
  FormNumberInput,
  FormNumberInputField,
} from "@/components/form/FormNumberInput";
import { FormSelect } from "@/components/form/FormSelect";
import { FormSubmitButton } from "@/components/form/FormSubmitButton";
import { FormSwitch, FormSwitchField } from "@/components/form/FormSwitch";

export const { fieldContext, formContext, useFieldContext, useFormContext } =
  createFormHookContexts();

export const { useAppForm, withForm, useTypedAppFormContext } = createFormHook({
  fieldContext,
  formContext,

  fieldComponents: {
    Root: FormField,

    Input: FormInput,
    InputField: FormInputField,

    NumberInput: FormNumberInput,
    NumberInputField: FormNumberInputField,

    Select: FormSelect,

    Switch: FormSwitch,
    SwitchField: FormSwitchField,
  },
  formComponents: {
    Root: Form,

    SubmitButton: FormSubmitButton,
  },
});
