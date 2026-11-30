import { createFileRoute } from "@tanstack/react-router";
import { queryClient } from "@/lib/query";
import { q } from "@/orpc";
import { LoginForm } from "./-components/LoginForm";

export const Route = createFileRoute("/(auth)/login")({
  component: RouteComponent,
  async beforeLoad() {
    const setup = await queryClient.query({
      ...q.setup.get.queryOptions(),
      staleTime: "static",
    });
    if (!setup.complete) {
      throw Route.redirect({ to: "/setup" });
    }
  },
});

function RouteComponent() {
  return (
    <>
      <div className="flex flex-col gap-2">
        <h2 className="font-display text-heading">Sign in</h2>
        <p className="text-muted">Use the account of this server.</p>
      </div>
      <LoginForm />
    </>
  );
}
