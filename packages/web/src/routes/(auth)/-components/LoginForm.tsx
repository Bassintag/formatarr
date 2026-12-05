import { m } from "@/paraglide/messages.js";
import { useLoginForm } from "../-hooks/useLoginForm";

export function LoginForm() {
  const form = useLoginForm();

  return (
    <form.AppForm>
      <form.Root className="flex flex-col gap-4">
        <form.AuthFields />
        <form.SubmitButton>{m.authSignIn()}</form.SubmitButton>
      </form.Root>
    </form.AppForm>
  );
}
