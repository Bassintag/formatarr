import { QueryClientProvider } from "@tanstack/react-query";
import { createRouter, RouterProvider } from "@tanstack/react-router";
import { StrictMode, useEffect } from "react";
import { type Container, createRoot } from "react-dom/client";
import { ErrorPage } from "@/components/ErrorPage";
import { Toaster } from "@/components/Toast";
import { routeTree } from "@/routeTree.gen";
import { useAuthStore } from "./hooks/useAuthStore";
import "./index.css";
import "./lib/locale";
import { queryClient } from "./lib/query";

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}

const router = createRouter({
  routeTree,
  defaultErrorComponent: ErrorPage,
  context: { authenticated: useAuthStore.getState().tokens != null },
});

function ContextRouterProvider() {
  const authenticated = useAuthStore((s) => s.tokens != null);

  useEffect(() => {
    return useAuthStore.subscribe(() => router.invalidate());
  }, []);

  return <RouterProvider router={router} context={{ authenticated }} />;
}

createRoot(document.getElementById("root") as Container).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <ContextRouterProvider />
      <Toaster />
    </QueryClientProvider>
  </StrictMode>,
);
