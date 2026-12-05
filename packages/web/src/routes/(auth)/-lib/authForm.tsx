import { formOptions } from "@tanstack/react-form";
import type { ComponentProps, HTMLInputAutoCompleteAttribute } from "react";
import { FormInputField } from "@/components/form/FormInput";
import { extendForm } from "@/lib/form";
import { m } from "@/paraglide/messages";

export const authFormOptions = formOptions({
  defaultValues: {
    username: "",
    password: "",
  },
});

export const AuthForm = extendForm({
  fieldComponents: {
    UsernameField(props: ComponentProps<typeof FormInputField>) {
      return (
        <FormInputField
          label={m.authUsername()}
          autoComplete="username"
          {...props}
        />
      );
    },
    PasswordField(props: ComponentProps<typeof FormInputField>) {
      return (
        <FormInputField type="password" label={m.authPassword()} {...props} />
      );
    },
  },
  formComponents: {
    AuthFields({
      autoComplete = "current-password",
    }: {
      autoComplete?: HTMLInputAutoCompleteAttribute;
    }) {
      const form = AuthForm.useTypedAppFormContext(authFormOptions);

      return (
        <>
          <form.AppField name="username">
            {(field) => <field.UsernameField />}
          </form.AppField>
          <form.AppField name="password">
            {(field) => <field.PasswordField autoComplete={autoComplete} />}
          </form.AppField>
        </>
      );
    },
  },
});
