import type { JobDetails } from "@formatarr/contract";
import { useSuspenseQuery } from "@tanstack/react-query";
import { type ComponentProps, Suspense } from "react";
import { Card, CardBody, CardHeader, CardTitle } from "@/components/Card";
import { Skeleton } from "@/components/Skeleton";
import { formatBytes } from "@/lib/format";
import { q } from "@/orpc";
import { m } from "@/paraglide/messages.js";
import { JobCancelButton } from "./JobCancelButton";
import { JobDetailsButton } from "./JobDetailsButton";
import { JobFormats } from "./JobFormats";
import { JobProgress } from "./JobProgress";

export function ActiveJobs() {
  return (
    <ActiveJobsCard>
      <Suspense fallback={<ActiveJobsRowsSkeleton />}>
        <ActiveJobsContent />
      </Suspense>
    </ActiveJobsCard>
  );
}

function ActiveJobsContent() {
  const jobs = useSuspenseQuery(
    q.jobs.list.queryOptions({
      input: { status: ["running"], pageSize: 200 },
    }),
  );

  if (jobs.data.items.length === 0) {
    return <CardBody className="text-muted">{m.jobsNoneRunning()}</CardBody>;
  }

  return (
    <ul className="divide-y divide-line">
      {jobs.data.items.map((job) => (
        <ActiveJob key={job.id} job={job} />
      ))}
    </ul>
  );
}

function ActiveJob({ job }: { job: JobDetails }) {
  return (
    <li className="flex flex-col gap-2 p-4">
      <div className="flex flex-row items-center justify-between gap-4">
        <JobDetailsButton job={job} />
        <span className="shrink-0 font-mono text-data text-muted">
          {formatBytes(job.file.size)}
        </span>
      </div>
      <JobFormats job={job} />
      <JobProgress value={job.progress} />
      <div className="flex flex-row items-center justify-between gap-4">
        <span className="text-muted">{job.worker?.name}</span>
        <JobCancelButton job={job}>{m.commonCancel()}</JobCancelButton>
      </div>
    </li>
  );
}

export function ActiveJobsSkeleton() {
  return (
    <ActiveJobsCard aria-hidden="true">
      <ActiveJobsRowsSkeleton />
    </ActiveJobsCard>
  );
}

function ActiveJobsRowsSkeleton() {
  return (
    <div className="flex flex-col gap-2 p-4">
      <Skeleton className="h-11 w-64 max-w-full rounded-md" />
      <Skeleton className="h-7 w-48 max-w-full rounded-md" />
      <Skeleton className="h-2" />
      <Skeleton className="h-11 w-24 self-end rounded-md" />
    </div>
  );
}

function ActiveJobsCard({ children, ...props }: ComponentProps<typeof Card>) {
  return (
    <Card {...props}>
      <CardHeader variant="toolbar">
        <CardTitle>{m.jobsActive()}</CardTitle>
      </CardHeader>
      {children}
    </Card>
  );
}
