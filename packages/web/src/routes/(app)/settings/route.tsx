import { createFileRoute } from "@tanstack/react-router";
import { ApiKey } from "./-components/ApiKey";
import { IntegrationList } from "./-components/IntegrationList";
import { SettingsForm } from "./-components/SettingsForm";
import { WorkerList } from "./-components/WorkerList";

export const Route = createFileRoute("/(app)/settings")({
  component: RouteComponent,
});

function RouteComponent() {
  return (
    <>
      <header>
        <h1 className="font-display text-title">Settings</h1>
      </header>
      <main className="flex flex-col gap-6">
        <SettingsForm />
        <ApiKey />
        <WorkerList />
        <IntegrationList />
      </main>
    </>
  );
}
