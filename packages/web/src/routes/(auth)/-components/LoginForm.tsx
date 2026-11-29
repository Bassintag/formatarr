import { formOptions } from "@tanstack/react-form";
import z from "zod";
import { useAuthStore } from "@/hooks/useAuthStore";
import { useAppForm } from "@/lib/form";
import { client } from "@/orpc";

const Schema = z.object({
  username: z.string().nonempty(),
  password: z.string().nonempty(),
});

const options = formOptions({
  defaultValues: {
    username: "",
    password: "",
  },
  validators: {
    onSubmit: Schema,
  },
  async onSubmit({ value }) {
    const tokens = await client.auth.login(value);
    const state = useAuthStore.getState();
    state.setTokens(tokens);
  },
});

export function LoginForm() {
  const form = useAppForm(options);

  return (
    <form.AppForm>
      <form.Root className="flex flex-col gap-4">
        <form.AppField name="username">
          {(field) => <field.InputField label="Username" />}
        </form.AppField>
        <form.AppField name="password">
          {(field) => <field.InputField label="Password" type="password" />}
        </form.AppField>
        <form.SubmitButton>Sign in</form.SubmitButton>
      </form.Root>
    </form.AppForm>
  );
}
