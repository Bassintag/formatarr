import { ListJobsInputSchema } from "@formatarr/contract";
import { createFileRoute } from "@tanstack/react-router";
import { m } from "@/paraglide/messages.js";
import { JobCounters } from "./-components/JobCounters";
import { JobPanel } from "./-components/JobPanel";
import { JobSections } from "./-components/JobSections";
import { QueueStatusSchema } from "./-lib/job";

export const Route = createFileRoute("/(app)/")({
  component: RouteComponent,
  validateSearch: ListJobsInputSchema.pick({ page: true }).extend({
    status: QueueStatusSchema.optional(),
  }),
});

function RouteComponent() {
  return (
    <>
      <header>
        <h1 className="font-display text-title">{m.navQueue()}</h1>
      </header>
      <main className="flex flex-col gap-4 desktop:gap-6">
        <JobCounters />
        <JobSections />
      </main>
      <JobPanel />
    </>
  );
}
