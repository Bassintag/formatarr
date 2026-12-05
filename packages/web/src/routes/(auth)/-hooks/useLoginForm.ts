import { LoginInputSchema } from "@formatarr/contract";
import { formOptions } from "@tanstack/react-form";
import { useMutation } from "@tanstack/react-query";
import { useAuthStore } from "@/hooks/useAuthStore";
import { queryClient } from "@/lib/query";
import { q } from "@/orpc";
import { m } from "@/paraglide/messages";
import { AuthForm, authFormOptions } from "../-lib/authForm";

const options = formOptions({
  defaultValues: authFormOptions.defaultValues,
  validators: {
    onSubmit: LoginInputSchema,
  },
});

export function useLoginForm() {
  const login = useMutation(
    q.auth.login.mutationOptions({
      meta: { errorMessage: m.authSignInError() },
      onSuccess(tokens) {
        queryClient.removeQueries();
        useAuthStore.getState().setTokens(tokens);
      },
    }),
  );
  return AuthForm.useAppForm({
    ...options,
    async onSubmit({ value }) {
      await login.mutateAsync(value);
    },
  });
}
