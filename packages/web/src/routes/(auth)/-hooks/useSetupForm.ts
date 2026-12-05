import { SetupInputSchema } from "@formatarr/contract";
import { formOptions } from "@tanstack/react-form";
import { useMutation } from "@tanstack/react-query";
import z from "zod";
import { useAuthStore } from "@/hooks/useAuthStore";
import { queryClient } from "@/lib/query";
import { q } from "@/orpc";
import { m } from "@/paraglide/messages";
import { AuthForm, authFormOptions } from "../-lib/authForm";

const Schema = SetupInputSchema.extend({
  passwordConfirmation: z.string(),
}).refine((value) => value.password === value.passwordConfirmation, {
  path: ["passwordConfirmation"],
  message: m.setupPasswordMismatch(),
});

const options = formOptions({
  defaultValues: {
    ...authFormOptions.defaultValues,
    passwordConfirmation: "",
  },
  validators: {
    onSubmit: Schema,
  },
});

export function useSetupForm() {
  const setup = useMutation(
    q.setup.create.mutationOptions({
      meta: { errorMessage: m.setupError() },
      onSuccess({ complete, ...tokens }) {
        queryClient.removeQueries();
        queryClient.setQueryData(q.setup.get.queryKey(), { complete });
        useAuthStore.getState().setTokens(tokens);
      },
    }),
  );
  return AuthForm.useAppForm({
    ...options,
    async onSubmit({ value: { username, password } }) {
      await setup.mutateAsync({ username, password });
    },
  });
}
