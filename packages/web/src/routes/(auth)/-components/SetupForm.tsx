import { SetupInputSchema } from "@formatarr/contract";
import { formOptions } from "@tanstack/react-form";
import { useMutation } from "@tanstack/react-query";
import z from "zod";
import { useAuthStore } from "@/hooks/useAuthStore";
import { useAppForm } from "@/lib/form";
import { queryClient } from "@/lib/query";
import { q } from "@/orpc";

const Schema = SetupInputSchema.extend({
  passwordConfirmation: z.string(),
}).refine((value) => value.password === value.passwordConfirmation, {
  path: ["passwordConfirmation"],
  message: "Passwords do not match",
});

const options = formOptions({
  defaultValues: {
    username: "",
    password: "",
    passwordConfirmation: "",
  },
  validators: {
    onSubmit: Schema,
  },
});

export function SetupForm() {
  const setup = useMutation(
    q.setup.create.mutationOptions({
      meta: { errorMessage: "Could not create the account" },
      onSuccess({ complete, ...tokens }) {
        queryClient.removeQueries();
        queryClient.setQueryData(q.setup.get.queryKey(), { complete });
        useAuthStore.getState().setTokens(tokens);
      },
    }),
  );
  const form = useAppForm({
    ...options,
    async onSubmit({ value: { username, password } }) {
      await setup.mutateAsync({ username, password });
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
              autoComplete="new-password"
            />
          )}
        </form.AppField>
        <form.AppField name="passwordConfirmation">
          {(field) => (
            <field.InputField
              label="Confirm password"
              type="password"
              autoComplete="new-password"
            />
          )}
        </form.AppField>
        <form.SubmitButton>Create account</form.SubmitButton>
      </form.Root>
    </form.AppForm>
  );
}
