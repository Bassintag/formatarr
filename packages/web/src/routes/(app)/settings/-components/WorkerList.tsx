import { useSuspenseQuery } from "@tanstack/react-query";
import { Suspense } from "react";
import { Card, CardBody, CardHeader, CardTitle } from "@/components/Card";
import { Skeleton } from "@/components/Skeleton";
import { q } from "@/orpc";
import { m } from "@/paraglide/messages.js";
import { WorkerCreateButton } from "./WorkerCreateButton";
import { WorkerRow } from "./WorkerRow";

export function WorkerList() {
  return (
    <Card>
      <CardHeader variant="toolbar">
        <CardTitle>{m.workersTitle()}</CardTitle>
        <WorkerCreateButton>{m.workerAdd()}</WorkerCreateButton>
      </CardHeader>
      <Suspense fallback={<WorkerListSkeleton />}>
        <WorkerListContent />
      </Suspense>
    </Card>
  );
}

function WorkerListContent() {
  const workers = useSuspenseQuery(q.workers.list.queryOptions());

  if (workers.data.length === 0) {
    return (
      <CardBody className="flex flex-col gap-2">
        <p className="font-semibold">{m.workersEmptyTitle()}</p>
        <p className="text-muted">{m.workersEmptyDescription()}</p>
      </CardBody>
    );
  }

  return (
    <ul className="divide-y divide-line">
      {workers.data.map((worker) => (
        <li key={worker.id}>
          <WorkerRow worker={worker} />
        </li>
      ))}
    </ul>
  );
}

function WorkerListSkeleton() {
  return (
    <div className="divide-y divide-line">
      {["first", "second"].map((key) => (
        <div
          key={key}
          className="flex flex-row flex-wrap items-center gap-4 p-4"
        >
          <div className="flex min-w-0 grow basis-50 flex-col gap-2">
            <Skeleton className="h-4 w-32 rounded-md" />
            <Skeleton className="h-4 w-48 max-w-full rounded-md" />
          </div>
          <Skeleton className="h-5.5 w-10 rounded-full" />
          <div className="flex flex-row flex-wrap gap-2">
            <Skeleton className="h-11 w-22 rounded-md" />
            <Skeleton className="h-11 w-26 rounded-md" />
            <Skeleton className="h-11 w-20 rounded-md" />
          </div>
        </div>
      ))}
    </div>
  );
}
