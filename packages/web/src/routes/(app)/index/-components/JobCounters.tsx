import type { JobStatus } from "@formatarr/contract";
import { useSuspenseQuery } from "@tanstack/react-query";
import { type ComponentProps, Suspense } from "react";
import { Card, CardBody } from "@/components/Card";
import { Skeleton } from "@/components/Skeleton";
import { Status } from "@/components/Status";
import { formatNumber } from "@/lib/format";
import { q } from "@/orpc";
import { m } from "@/paraglide/messages.js";
import { jobStatuses } from "../-lib/job";

const COUNTERS: JobStatus[] = ["running", "queued", "succeeded", "failed"];

export function JobCounters() {
  return (
    <Suspense fallback={<JobCountersSkeleton />}>
      <JobCountersContent />
    </Suspense>
  );
}

function JobCountersContent() {
  const queue = useSuspenseQuery(q.queue.get.queryOptions());

  return (
    <JobCounterGrid aria-label={m.jobsCounters()}>
      {COUNTERS.map((status) => (
        <Card key={status}>
          <CardBody className="flex flex-col gap-2">
            <Status status={jobStatuses[status].color}>
              {jobStatuses[status].label}
            </Status>
            <p className="font-display text-title">
              {formatNumber(queue.data.jobCounts[status])}
            </p>
          </CardBody>
        </Card>
      ))}
    </JobCounterGrid>
  );
}

function JobCountersSkeleton() {
  return (
    <JobCounterGrid aria-hidden="true">
      {COUNTERS.map((status) => (
        <Card key={status}>
          <CardBody className="flex flex-col gap-2">
            <Skeleton className="h-5 w-20 rounded-md" />
            <Skeleton className="h-8.5 w-16 rounded-md" />
          </CardBody>
        </Card>
      ))}
    </JobCounterGrid>
  );
}

function JobCounterGrid(props: ComponentProps<"section">) {
  return (
    <section
      className="grid grid-cols-2 gap-4 desktop:grid-cols-4"
      {...props}
    />
  );
}
