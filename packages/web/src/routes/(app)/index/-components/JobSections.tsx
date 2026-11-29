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
        <PlaceholderTitle>No jobs yet</PlaceholderTitle>
        <PlaceholderDescription>
          Jobs appear here when a scan finds files that do not match the rules
          of their library.
        </PlaceholderDescription>
        <Link to="/libraries" className={buttonVariants()}>
          Go to libraries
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
