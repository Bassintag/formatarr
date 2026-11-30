import type { JobDetails } from "@formatarr/contract";
import { useMutation } from "@tanstack/react-query";
import type { ComponentProps } from "react";
import { Button } from "@/components/Button";
import {
  Dialog,
  DialogBody,
  DialogClose,
  DialogFooter,
  DialogHeader,
} from "@/components/Dialog";
import { usePopover } from "@/hooks/usePopover";
import { getFileName } from "@/lib/file";
import { q } from "@/orpc";
import { invalidateJobs } from "../-lib/job";

export function JobCancelButton({
  job,
  ...props
}: ComponentProps<typeof Button> & { job: JobDetails }) {
  const popover = usePopover();
  const cancel = useMutation(
    q.jobs.update.mutationOptions({
      meta: { errorMessage: "Could not cancel the job" },
      onSuccess() {
        popover.hide();
      },
      onSettled: invalidateJobs,
    }),
  );

  function confirm() {
    cancel.mutate({ id: job.id, status: "cancelled" });
  }

  if (job.status !== "running") {
    return <Button disabled={cancel.isPending} onClick={confirm} {...props} />;
  }

  return (
    <>
      <Button popoverTarget={popover.id} {...props} />
      <Dialog id={popover.id}>
        <DialogHeader>Cancel this job?</DialogHeader>
        <DialogBody>
          <p>
            Progress on{" "}
            <span className="font-mono text-data wrap-anywhere">
              {getFileName(job.file)}
            </span>{" "}
            will be lost. The original file is not changed.
          </p>
        </DialogBody>
        <DialogFooter>
          <DialogClose>Keep job</DialogClose>
          <Button variant="solid" disabled={cancel.isPending} onClick={confirm}>
            Cancel job
          </Button>
        </DialogFooter>
      </Dialog>
    </>
  );
}
