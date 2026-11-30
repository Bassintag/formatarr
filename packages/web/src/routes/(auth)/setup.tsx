import { createFileRoute } from "@tanstack/react-router";
import { queryClient } from "@/lib/query";
import { q } from "@/orpc";
import { SetupForm } from "./-components/SetupForm";

export const Route = createFileRoute("/(auth)/setup")({
  component: RouteComponent,
  async beforeLoad() {
    const setup = await queryClient.query({
      ...q.setup.get.queryOptions(),
      staleTime: "static",
    });
    if (setup.complete) {
      throw Route.redirect({ to: "/login" });
    }
  },
});

function RouteComponent() {
  return (
    <>
      <div className="flex flex-col gap-2">
        <h2 className="font-display text-heading">Create your account</h2>
        <p className="text-muted">
          This account protects access to your server.
        </p>
      </div>
      <SetupForm />
    </>
  );
}
