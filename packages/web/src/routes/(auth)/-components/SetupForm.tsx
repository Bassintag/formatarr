import { m } from "@/paraglide/messages.js";
import { useSetupForm } from "../-hooks/useSetupForm";

export function SetupForm() {
  const form = useSetupForm();

  return (
    <form.AppForm>
      <form.Root className="flex flex-col gap-4">
        <form.AuthFields />
        <form.AppField name="passwordConfirmation">
          {(field) => (
            <field.PasswordField
              label={m.setupConfirmPassword()}
              autoComplete="new-password"
            />
          )}
        </form.AppField>
        <form.SubmitButton>{m.setupSubmit()}</form.SubmitButton>
      </form.Root>
    </form.AppForm>
  );
}
