import { createFileRoute } from "@tanstack/react-router";
import { LibraryCreateButton } from "./-components/LibraryCreateButton";
import { LibraryList } from "./-components/LibraryList";

export const Route = createFileRoute("/(app)/libraries")({
  component: RouteComponent,
});

function RouteComponent() {
  return (
    <>
      <header className="flex flex-row items-center justify-between gap-4">
        <h1 className="text-title">Libraries</h1>
        <LibraryCreateButton variant="solid">Add library</LibraryCreateButton>
      </header>
      <main>
        <LibraryList />
      </main>
    </>
  );
}
