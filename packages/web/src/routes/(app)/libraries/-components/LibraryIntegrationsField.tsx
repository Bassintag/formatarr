import { useSuspenseQuery } from "@tanstack/react-query";
import { Suspense } from "react";
import { Skeleton } from "@/components/Skeleton";
import { useTypedAppFormContext } from "@/lib/form";
import { q } from "@/orpc";
import { libraryFormOptions } from "../-lib/libraryForm";

export function LibraryIntegrationsField() {
  return (
    <section className="flex flex-col gap-2">
      <h3 className="font-display text-heading">Integrations</h3>
      <Suspense fallback={<LibraryIntegrationsFieldSkeleton />}>
        <LibraryIntegrationsFieldContent />
      </Suspense>
    </section>
  );
}

function LibraryIntegrationsFieldContent() {
  const form = useTypedAppFormContext(libraryFormOptions);
  const integrations = useSuspenseQuery(
    q.integrations.list.queryOptions({
      input: {},
      select: (data) => data.items,
    }),
  );

  return (
    <form.AppField name="integrations">
      {(field) =>
        integrations.data.map(({ id, name }) => (
          <field.SwitchField
            key={id}
            label={name}
            checked={field.state.value.some((link) => link.id === id)}
            onCheckedChange={(checked) =>
              field.handleChange((links) =>
                checked
                  ? [...links, { id }]
                  : links.filter((link) => link.id !== id),
              )
            }
          />
        ))
      }
    </form.AppField>
  );
}

function LibraryIntegrationsFieldSkeleton() {
  return (
    <div className="flex min-h-11 items-center gap-4">
      <Skeleton className="h-5.5 w-10 rounded-full" />
      <Skeleton className="h-4 w-32 rounded-md" />
    </div>
  );
}
