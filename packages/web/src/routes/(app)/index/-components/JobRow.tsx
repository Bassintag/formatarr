import type { JobDetails } from "@formatarr/contract";
import { Status } from "@/components/Status";
import { jobStatuses } from "../-lib/job";
import { JobActions } from "./JobActions";
import { JobDetailsButton } from "./JobDetailsButton";
import { JobFormats } from "./JobFormats";

export function JobRow({ job }: { job: JobDetails }) {
  const { label, color } = jobStatuses[job.status];

  return (
    <li className="flex flex-row flex-wrap items-center gap-4 p-4">
      <div className="flex min-w-0 grow basis-64 flex-col items-start gap-2">
        <JobDetailsButton job={job} />
        <JobFormats job={job} />
      </div>
      <div className="w-28">
        <Status status={color}>{label}</Status>
      </div>
      <div className="flex w-21 flex-col items-end gap-2">
        <JobActions job={job} />
      </div>
    </li>
  );
}
