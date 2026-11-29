import { useSuspenseQuery } from "@tanstack/react-query";
import { Suspense } from "react";
import { Card, CardBody, CardHeader, CardTitle } from "@/components/Card";
import { Skeleton } from "@/components/Skeleton";
import { q } from "@/orpc";
import { IntegrationCreateButton } from "./IntegrationCreateButton";
import { IntegrationRow } from "./IntegrationRow";

export function IntegrationList() {
  return (
    <Card>
      <CardHeader variant="toolbar">
        <CardTitle>Integrations</CardTitle>
        <IntegrationCreateButton>Add integration</IntegrationCreateButton>
      </CardHeader>
      <Suspense fallback={<IntegrationListSkeleton />}>
        <IntegrationListContent />
      </Suspense>
    </Card>
  );
}

function IntegrationListContent() {
  const integrations = useSuspenseQuery(
    q.integrations.list.queryOptions({
      input: { pageSize: 200 },
      select: (data) => data.items,
    }),
  );

  if (integrations.data.length === 0) {
    return (
      <CardBody className="flex flex-col gap-2">
        <p className="font-semibold">No integrations yet</p>
        <p className="text-muted">
          Connect Radarr or Sonarr to rescan their media after a conversion.
        </p>
      </CardBody>
    );
  }

  return (
    <ul className="divide-y divide-line">
      {integrations.data.map((integration) => (
        <li key={integration.id}>
          <IntegrationRow integration={integration} />
        </li>
      ))}
    </ul>
  );
}

function IntegrationListSkeleton() {
  return (
    <div className="divide-y divide-line">
      {["first", "second"].map((key) => (
        <div
          key={key}
          className="flex flex-row flex-wrap items-center gap-4 p-4"
        >
          <div className="flex min-w-0 grow basis-55 flex-col gap-2">
            <Skeleton className="h-4 w-32 rounded-md" />
            <Skeleton className="h-4 w-16 rounded-md" />
            <Skeleton className="h-4 w-64 max-w-full rounded-md" />
          </div>
          <Skeleton className="h-5.5 w-10 rounded-full" />
          <div className="flex flex-row flex-wrap gap-2">
            <Skeleton className="h-11 w-16 rounded-md" />
            <Skeleton className="h-11 w-16 rounded-md" />
            <Skeleton className="h-11 w-20 rounded-md" />
          </div>
        </div>
      ))}
    </div>
  );
}
