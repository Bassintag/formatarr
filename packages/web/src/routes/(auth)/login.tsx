import { createFileRoute } from "@tanstack/react-router";
import { LoginForm } from "./-components/LoginForm";

export const Route = createFileRoute("/(auth)/login")({
  component: RouteComponent,
});

function RouteComponent() {
  return (
    <>
      <div className="gap flex flex-col gap-2">
        <h2 className="font-display text-heading">Sign in</h2>
        <p className="text-muted">Use the account of this server</p>
      </div>
      <LoginForm />
    </>
  );
}
