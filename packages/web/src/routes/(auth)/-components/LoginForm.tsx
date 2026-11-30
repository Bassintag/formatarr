import { formOptions } from "@tanstack/react-form";
import { useMutation } from "@tanstack/react-query";
import z from "zod";
import { useAuthStore } from "@/hooks/useAuthStore";
import { useAppForm } from "@/lib/form";
import { q } from "@/orpc";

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
});

export function LoginForm() {
  const login = useMutation(
    q.auth.login.mutationOptions({
      meta: { errorMessage: "Could not sign in" },
      onSuccess(tokens) {
        useAuthStore.getState().setTokens(tokens);
      },
    }),
  );
  const form = useAppForm({
    ...options,
    async onSubmit({ value }) {
      await login.mutateAsync(value);
    },
  });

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
