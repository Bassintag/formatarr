import { createFileRoute, Outlet } from "@tanstack/react-router";
import { Sidebar } from "./-components/Sidebar";

export const Route = createFileRoute("/(app)")({
  component: RouteComponent,
  beforeLoad({ context }) {
    if (!context.authenticated) {
      throw Route.redirect({ to: "/login" });
    }
  },
});

function RouteComponent() {
  return (
    <>
      <Sidebar />
      <div className="flex flex-col gap-6 p-6 desktop:ml-(--sidebar-w)">
        <Outlet />
      </div>
    </>
  );
}
