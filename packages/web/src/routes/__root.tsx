import { createRootRouteWithContext, Outlet } from "@tanstack/react-router";

export const Route = createRootRouteWithContext<{ authenticated: boolean }>()({
  component: Outlet,
});
