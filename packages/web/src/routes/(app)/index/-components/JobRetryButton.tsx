import type { JobDetails } from "@formatarr/contract";
import { useMutation } from "@tanstack/react-query";
import type { ComponentProps } from "react";
import { Button } from "@/components/Button";
import { q } from "@/orpc";
import { m } from "@/paraglide/messages.js";

export function JobRetryButton({
  job,
  ...props
}: ComponentProps<typeof Button> & { job: JobDetails }) {
  const retry = useMutation(
    q.jobs.update.mutationOptions({
      meta: {
        errorMessage: m.jobRetryError(),
        invalidates: [q.jobs.key(), q.queue.key()],
      },
    }),
  );

  return (
    <Button
      disabled={retry.isPending}
      onClick={() => retry.mutate({ id: job.id, status: "queued" })}
      {...props}
    />
  );
}
