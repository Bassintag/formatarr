import type { JobDetails } from "@formatarr/contract";
import { useMutation } from "@tanstack/react-query";
import type { ComponentProps } from "react";
import { Button } from "@/components/Button";
import { q } from "@/orpc";
import { m } from "@/paraglide/messages.js";
import { invalidateJobs } from "../-lib/job";

export function JobRetryButton({
  job,
  ...props
}: ComponentProps<typeof Button> & { job: JobDetails }) {
  const retry = useMutation(
    q.jobs.create.mutationOptions({
      meta: { errorMessage: m.jobRetryError() },
      onSettled: invalidateJobs,
    }),
  );

  return (
    <Button
      disabled={retry.isPending}
      onClick={() => retry.mutate({ fileId: job.fileId })}
      {...props}
    />
  );
}
