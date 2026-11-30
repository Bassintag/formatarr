import type { JobDetails } from "@formatarr/contract";
import { ParaglideMessage } from "@inlang/paraglide-js-react";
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
import { m } from "@/paraglide/messages.js";
import { invalidateJobs } from "../-lib/job";

export function JobCancelButton({
  job,
  ...props
}: ComponentProps<typeof Button> & { job: JobDetails }) {
  const popover = usePopover();
  const cancel = useMutation(
    q.jobs.update.mutationOptions({
      meta: { errorMessage: m.jobCancelError() },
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
        <DialogHeader>{m.jobCancelTitle()}</DialogHeader>
        <DialogBody>
          <p>
            <ParaglideMessage
              message={m.jobCancelBody}
              inputs={{ name: getFileName(job.file) }}
              markup={{
                file: ({ children }) => (
                  <span className="font-mono text-data wrap-anywhere">
                    {children}
                  </span>
                ),
              }}
            />
          </p>
        </DialogBody>
        <DialogFooter>
          <DialogClose>{m.jobKeep()}</DialogClose>
          <Button variant="solid" disabled={cancel.isPending} onClick={confirm}>
            {m.jobCancel()}
          </Button>
        </DialogFooter>
      </Dialog>
    </>
  );
}
