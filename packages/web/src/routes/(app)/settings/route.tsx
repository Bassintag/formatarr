import { createFileRoute } from "@tanstack/react-router";
import { m } from "@/paraglide/messages.js";
import { ApiKey } from "./-components/ApiKey";
import { IntegrationList } from "./-components/IntegrationList";
import { LanguageSettings } from "./-components/LanguageSettings";
import { SettingsForm } from "./-components/SettingsForm";
import { WorkerList } from "./-components/WorkerList";

export const Route = createFileRoute("/(app)/settings")({
  component: RouteComponent,
});

function RouteComponent() {
  return (
    <>
      <header>
        <h1 className="font-display text-title">{m.navSettings()}</h1>
      </header>
      <main className="flex flex-col gap-4 desktop:gap-6">
        <SettingsForm />
        <LanguageSettings />
        <ApiKey />
        <WorkerList />
        <IntegrationList />
      </main>
    </>
  );
}
