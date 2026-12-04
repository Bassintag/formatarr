import type { JobDetails } from "@formatarr/contract";
import { ParaglideMessage } from "@inlang/paraglide-js-react";
import { useMutation } from "@tanstack/react-query";
import type { ComponentProps } from "react";
import { Button } from "@/components/Button";
import { ConfirmDialog } from "@/components/ConfirmDialog";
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
      <ConfirmDialog
        id={popover.id}
        title={m.jobCancelTitle()}
        cancelLabel={m.jobKeep()}
        confirmLabel={m.jobCancel()}
        pending={cancel.isPending}
        onConfirm={confirm}
      >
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
      </ConfirmDialog>
    </>
  );
}
