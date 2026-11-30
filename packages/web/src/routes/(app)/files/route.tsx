import { ListFilesInputSchema } from "@formatarr/contract";
import { createFileRoute } from "@tanstack/react-router";
import { m } from "@/paraglide/messages.js";
import { FileFilters } from "./-components/FileFilters";
import { FileList } from "./-components/FileList";

export const Route = createFileRoute("/(app)/files")({
  component: RouteComponent,
  validateSearch: ListFilesInputSchema.omit({ pageSize: true }),
});

function RouteComponent() {
  return (
    <>
      <header>
        <h1 className="font-display text-title">{m.navFiles()}</h1>
      </header>
      <main className="flex flex-col gap-6">
        <FileFilters />
        <FileList />
      </main>
    </>
  );
}
