import type { JobDetails } from "@formatarr/contract";
import { getFileName } from "@/lib/file";
import { JOB_PANEL_ID, useSelectedJob } from "../-lib/job";

export function JobDetailsButton({ job }: { job: JobDetails }) {
  return (
    <button
      type="button"
      popoverTarget={JOB_PANEL_ID}
      onClick={() => useSelectedJob.setState({ id: job.id })}
      className="flex min-h-11 max-w-full min-w-0 cursor-pointer items-center font-mono text-data font-semibold"
    >
      <span className="truncate">{getFileName(job.file)}</span>
    </button>
  );
}
