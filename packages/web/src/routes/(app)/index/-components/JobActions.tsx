import type { JobDetails } from "@formatarr/contract";
import type { ComponentProps } from "react";
import type { Button } from "@/components/Button";
import { m } from "@/paraglide/messages.js";
import { JobCancelButton } from "./JobCancelButton";
import { JobRetryButton } from "./JobRetryButton";

export function JobActions({
  job,
  cancelLabel = m.commonCancel(),
  retryLabel = m.commonRetry(),
  ...props
}: ComponentProps<typeof Button> & {
  job: JobDetails;
  cancelLabel?: string;
  retryLabel?: string;
}) {
  switch (job.status) {
    case "queued":
    case "running":
      return (
        <JobCancelButton job={job} {...props}>
          {cancelLabel}
        </JobCancelButton>
      );
    case "failed":
    case "cancelled":
      return (
        <JobRetryButton job={job} {...props}>
          {retryLabel}
        </JobRetryButton>
      );
    case "succeeded":
      return null;
  }
}
