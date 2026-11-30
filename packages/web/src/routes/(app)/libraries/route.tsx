import { createFileRoute } from "@tanstack/react-router";
import { m } from "@/paraglide/messages.js";
import { LibraryCreateButton } from "./-components/LibraryCreateButton";
import { LibraryList } from "./-components/LibraryList";

export const Route = createFileRoute("/(app)/libraries")({
  component: RouteComponent,
});

function RouteComponent() {
  return (
    <>
      <header className="flex flex-row flex-wrap items-center justify-between gap-4">
        <h1 className="text-title">{m.navLibraries()}</h1>
        <LibraryCreateButton variant="solid">
          {m.libraryAdd()}
        </LibraryCreateButton>
      </header>
      <main>
        <LibraryList />
      </main>
    </>
  );
}
