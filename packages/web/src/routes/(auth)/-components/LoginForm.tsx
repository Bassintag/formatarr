import { LoginInputSchema } from "@formatarr/contract";
import { formOptions } from "@tanstack/react-form";
import { useMutation } from "@tanstack/react-query";
import { useAuthStore } from "@/hooks/useAuthStore";
import { useAppForm } from "@/lib/form";
import { queryClient } from "@/lib/query";
import { q } from "@/orpc";

const options = formOptions({
  defaultValues: {
    username: "",
    password: "",
  },
  validators: {
    onSubmit: LoginInputSchema,
  },
});

export function LoginForm() {
  const login = useMutation(
    q.auth.login.mutationOptions({
      meta: { errorMessage: "Could not sign in" },
      onSuccess(tokens) {
        queryClient.removeQueries();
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
          {(field) => (
            <field.InputField label="Username" autoComplete="username" />
          )}
        </form.AppField>
        <form.AppField name="password">
          {(field) => (
            <field.InputField
              label="Password"
              type="password"
              autoComplete="current-password"
            />
          )}
        </form.AppField>
        <form.SubmitButton>Sign in</form.SubmitButton>
      </form.Root>
    </form.AppForm>
  );
}
