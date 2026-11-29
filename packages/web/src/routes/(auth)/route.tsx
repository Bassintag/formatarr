import { createFileRoute, Outlet } from "@tanstack/react-router";
import { Card, CardBody } from "@/components/Card";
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
    <div className="flex h-dvh items-center justify-center px-6">
      <Mire className="fixed top-0 right-0 left-0" size="lg" />
      <Card className="w-full max-w-100">
        <CardBody className="flex flex-col gap-4">
          <h1 className="font-display text-title">Formatarr</h1>
          <Outlet />
        </CardBody>
      </Card>
    </div>
  );
}
