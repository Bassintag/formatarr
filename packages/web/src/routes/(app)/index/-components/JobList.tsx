import type { ListJobsInput } from "@formatarr/contract";
import { useSuspenseQuery } from "@tanstack/react-query";
import { getRouteApi } from "@tanstack/react-router";
import { type ComponentProps, Suspense, useDeferredValue } from "react";
import { Card, CardBody, CardHeader, CardTitle } from "@/components/Card";
import { Pagination } from "@/components/Pagination";
import { Skeleton } from "@/components/Skeleton";
import { formatNumber } from "@/lib/format";
import { q } from "@/orpc";
import { m } from "@/paraglide/messages.js";
import { QueueStatusSchema } from "../-lib/job";
import { JobRow } from "./JobRow";
import { JobStatusSelect } from "./JobStatusSelect";

const PAGE_SIZE = 50;

const Route = getRouteApi("/(app)/");

export function JobList() {
  const search = useDeferredValue(Route.useSearch());

  return (
    <Suspense fallback={<JobListSkeleton />}>
      <JobListContent search={search} />
    </Suspense>
  );
}

function JobListContent({
  search,
}: {
  search: Pick<ListJobsInput, "page"> & {
    status?: (typeof QueueStatusSchema.options)[number];
  };
}) {
  const navigate = Route.useNavigate();
  const jobs = useSuspenseQuery(
    q.jobs.list.queryOptions({
      input: {
        status: search.status ? [search.status] : QueueStatusSchema.options,
        page: search.page,
        pageSize: PAGE_SIZE,
      },
    }),
  );
  const { items, total } = jobs.data;
  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));

  function goToPage(page: number) {
    navigate({ search: (previous) => ({ ...previous, page }) });
  }

  return (
    <>
      <JobListCard>
        {items.length === 0 ? (
          <CardBody className="text-muted">{m.jobsNone()}</CardBody>
        ) : (
          <ul className="divide-y divide-line">
            {items.map((job) => (
              <JobRow key={job.id} job={job} />
            ))}
          </ul>
        )}
      </JobListCard>
      <Pagination
        page={search.page}
        total={total}
        pageSize={PAGE_SIZE}
        onPageChange={goToPage}
      >
        {m.jobsPage({
          page: formatNumber(search.page + 1),
          total: formatNumber(pageCount),
        })}
      </Pagination>
    </>
  );
}

export function JobListSkeleton() {
  return (
    <JobListCard aria-hidden="true">
      <div className="divide-y divide-line">
        {["first", "second", "third"].map((key) => (
          <div key={key} className="flex flex-row flex-wrap gap-4 p-4">
            <div className="flex grow basis-64 flex-col gap-2">
              <Skeleton className="h-11 w-48 max-w-full rounded-md" />
              <Skeleton className="h-7 w-32 rounded-md" />
            </div>
            <Skeleton className="h-5 w-24 self-center rounded-md" />
            <Skeleton className="h-11 w-21 self-center rounded-md" />
          </div>
        ))}
      </div>
    </JobListCard>
  );
}

function JobListCard({ children, ...props }: ComponentProps<typeof Card>) {
  return (
    <Card {...props}>
      <CardHeader variant="toolbar">
        <CardTitle>{m.navQueue()}</CardTitle>
        <JobStatusSelect />
      </CardHeader>
      {children}
    </Card>
  );
}
