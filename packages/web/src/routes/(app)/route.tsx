import { createFileRoute, Outlet } from "@tanstack/react-router";
import { useEvents } from "@/hooks/useEvents";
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
  useEvents();

  return (
    <>
      <Sidebar />
      <div className="flex flex-col gap-4 p-4 desktop:ml-(--sidebar-w) desktop:gap-6 desktop:p-6">
        <Outlet />
      </div>
    </>
  );
}
