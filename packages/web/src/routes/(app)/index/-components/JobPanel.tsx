import type { JobDetails, JobId, JobLog } from "@formatarr/contract";
import { useSuspenseQueries } from "@tanstack/react-query";
import { format } from "date-fns";
import { Suspense } from "react";
import { DialogFooter } from "@/components/Dialog";
import { Fact, Facts, Section } from "@/components/Facts";
import { Panel, PanelBody, PanelHeader } from "@/components/Panel";
import { Skeleton } from "@/components/Skeleton";
import { Status } from "@/components/Status";
import { getFileName } from "@/lib/file";
import { formatBytes } from "@/lib/format";
import { ruleNames } from "@/lib/rule";
import { q } from "@/orpc";
import { m } from "@/paraglide/messages.js";
import { JOB_PANEL_ID, jobStatuses, useSelectedJob } from "../-lib/job";
import { JobActions } from "./JobActions";
import { JobFormat } from "./JobFormats";
import { JobProgress } from "./JobProgress";

const DATE_FORMAT = "yyyy-MM-dd HH:mm";

export function JobPanel() {
  const id = useSelectedJob((state) => state.id);

  return (
    <Panel
      id={JOB_PANEL_ID}
      onToggle={(event) => {
        if (event.target !== event.currentTarget) return;
        if (event.newState === "closed") {
          useSelectedJob.setState({ id: undefined });
        }
      }}
    >
      {id !== undefined && (
        <Suspense key={id} fallback={<JobPanelSkeleton />}>
          <JobPanelContent id={id} />
        </Suspense>
      )}
    </Panel>
  );
}

function JobPanelContent({ id }: { id: JobId }) {
  const [{ data: job }, { data: logs }, { data: settings }] =
    useSuspenseQueries({
      queries: [
        q.jobs.get.queryOptions({ input: { id } }),
        q.jobs.listLogs.queryOptions({ input: { id } }),
        q.settings.get.queryOptions(),
      ],
    });

  return (
    <>
      <PanelHeader>{getFileName(job.file)}</PanelHeader>
      <PanelBody>
        <JobStatus job={job} />
        {job.rules.length > 0 && (
          <Section title={m.jobUnmetRules()}>
            <Facts>
              {job.rules.map((rule) => (
                <Fact key={rule.id} label={ruleNames[rule.type]}>
                  <JobFormat job={job} rule={rule} />
                </Fact>
              ))}
            </Facts>
          </Section>
        )}
        <JobInfo job={job} maxAttempts={settings.jobs.maxRetries + 1} />
        <JobLogs logs={logs} />
      </PanelBody>
      <JobFooter job={job} />
    </>
  );
}

function JobStatus({ job }: { job: JobDetails }) {
  const { label, color } = jobStatuses[job.status];
  const running = job.status === "running";

  return (
    <Section title={running ? m.jobProgress() : m.commonStatus()}>
      <Status status={color}>{label}</Status>
      {running && <JobProgress value={job.progress} />}
      {job.error && <p className="text-failed">{job.error}</p>}
    </Section>
  );
}

function JobFooter({ job }: { job: JobDetails }) {
  if (job.status === "succeeded") return null;

  return (
    <DialogFooter>
      <JobActions
        key={job.status}
        job={job}
        variant={
          job.status === "running" || job.status === "queued"
            ? "outline"
            : "solid"
        }
        cancelLabel={m.jobCancel()}
        retryLabel={m.jobRetry()}
      />
    </DialogFooter>
  );
}

function JobInfo({
  job,
  maxAttempts,
}: {
  job: JobDetails;
  maxAttempts: number;
}) {
  return (
    <Section title={m.jobDetails()}>
      <Facts>
        <Fact label={m.commonLibrary()}>{job.file.library.name}</Fact>
        <Fact label={m.commonSize()}>{formatBytes(job.file.size)}</Fact>
        {job.worker && <Fact label={m.jobWorker()}>{job.worker.name}</Fact>}
        {job.attempts > 0 && (
          <Fact label={m.jobAttempt()}>
            {m.jobAttemptValue({
              current: job.attempts,
              total: maxAttempts,
            })}
          </Fact>
        )}
        <Fact label={m.jobCreated()}>{format(job.createdAt, DATE_FORMAT)}</Fact>
        {job.startedAt && (
          <Fact label={m.jobStarted()}>
            {format(job.startedAt, DATE_FORMAT)}
          </Fact>
        )}
        {job.finishedAt && (
          <Fact label={m.jobFinished()}>
            {format(job.finishedAt, DATE_FORMAT)}
          </Fact>
        )}
      </Facts>
    </Section>
  );
}

function JobLogs({ logs }: { logs: JobLog[] }) {
  return (
    <Section title={m.jobLogs()}>
      {logs.length === 0 ? (
        <p className="text-muted">{m.jobLogsEmpty()}</p>
      ) : (
        <pre className="rounded-md border border-line bg-canvas p-4 font-mono text-data wrap-anywhere whitespace-pre-wrap">
          {logs
            .map((log) => `${format(log.createdAt, "HH:mm:ss")} ${log.message}`)
            .join("\n")}
        </pre>
      )}
    </Section>
  );
}

function JobPanelSkeleton() {
  return (
    <>
      <PanelHeader>
        <Skeleton className="h-4 w-48 rounded-md" />
      </PanelHeader>
      <PanelBody aria-hidden="true">
        <Skeleton className="h-16 rounded-md" />
        <Skeleton className="h-32 rounded-md" />
        <Skeleton className="h-32 rounded-md" />
      </PanelBody>
    </>
  );
}
