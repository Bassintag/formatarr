import { createFileRoute, Outlet } from "@tanstack/react-router";
import { Card } from "@/components/Card";
import { Mire } from "@/components/Mire";

export const Route = createFileRoute("/(auth)")({
  component: RouteComponent,
  beforeLoad({ context }) {
    if (context.authenticated) {
      throw Route.redirect({ to: "/" });
    }
  },
});

function RouteComponent() {
  return (
    <div className="flex min-h-dvh flex-col">
      <Mire size="lg" />
      <main className="flex flex-1 items-center justify-center px-4 py-6">
        <Card className="flex w-full max-w-100 flex-col gap-4 p-6">
          <h1 className="font-display text-title">Formatarr</h1>
          <Outlet />
        </Card>
      </main>
    </div>
  );
}
