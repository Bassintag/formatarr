import { useSuspenseQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { Suspense } from "react";
import { buttonVariants } from "@/components/Button";
import {
  Placeholder,
  PlaceholderDescription,
  PlaceholderTitle,
} from "@/components/Placeholder";
import { q } from "@/orpc";
import { m } from "@/paraglide/messages.js";
import { ActiveJobs, ActiveJobsSkeleton } from "./ActiveJobs";
import { JobList, JobListSkeleton } from "./JobList";

export function JobSections() {
  return (
    <Suspense fallback={<JobSectionsSkeleton />}>
      <JobSectionsContent />
    </Suspense>
  );
}

function JobSectionsContent() {
  const queue = useSuspenseQuery(q.queue.get.queryOptions());
  const empty = Object.values(queue.data.jobCounts).every(
    (count) => count === 0,
  );

  if (empty) {
    return (
      <Placeholder>
        <PlaceholderTitle>{m.jobsEmptyTitle()}</PlaceholderTitle>
        <PlaceholderDescription>
          {m.jobsEmptyDescription()}
        </PlaceholderDescription>
        <Link to="/libraries" className={buttonVariants()}>
          {m.jobsGoToLibraries()}
        </Link>
      </Placeholder>
    );
  }

  return (
    <>
      <ActiveJobs />
      <JobList />
    </>
  );
}

function JobSectionsSkeleton() {
  return (
    <>
      <ActiveJobsSkeleton />
      <JobListSkeleton />
    </>
  );
}
