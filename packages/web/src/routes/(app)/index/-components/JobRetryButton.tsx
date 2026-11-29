import type { JobDetails } from "@formatarr/contract";
import { useMutation } from "@tanstack/react-query";
import type { ComponentProps } from "react";
import { Button } from "@/components/Button";
import { q } from "@/orpc";
import { invalidateJobs } from "../-lib/job";

export function JobRetryButton({
  job,
  ...props
}: ComponentProps<typeof Button> & { job: JobDetails }) {
  const retry = useMutation(
    q.jobs.create.mutationOptions({ onSettled: invalidateJobs }),
  );

  return (
    <>
      <Button
        disabled={retry.isPending}
        onClick={() => retry.mutate({ fileId: job.fileId })}
        {...props}
      />
      {retry.error && (
        <p role="alert" className="text-right text-failed">
          {retry.error.message}
        </p>
      )}
    </>
  );
}
