import type { FileId, JobId, JobStatus, WorkerId } from "@formatarr/contract";
import { and, eq, inArray } from "drizzle-orm";
import { chunk } from "es-toolkit";
import type { Context } from "@/context";
import { files, jobLogs, jobs } from "@/db/schema";
import { firstOrThrow, type Tx } from "@/lib/db";

type JobChanges = {
  id: JobId;
  progress: number;
  status?: Extract<JobStatus, "succeeded">;
};

type Interruption = {
  reason: string;
  maxRetries: number;
  workerId?: WorkerId;
  id?: JobId;
  countAttempt?: boolean;
};

export async function publishJobStatus(
  events: Context["events"],
  updates: { id: JobId; status: JobStatus }[],
) {
  for (const { id, status } of updates) {
    await events.publish("event", { type: "job.status", id, status });
  }
}

export function applyJobChanges(
  tx: Tx,
  workerId: WorkerId,
  { id, ...changes }: JobChanges,
) {
  const { status } = changes;
  const job = firstOrThrow(
    tx
      .update(jobs)
      .set({ ...changes, finishedAt: status && new Date() })
      .where(
        and(
          eq(jobs.id, id),
          eq(jobs.workerId, workerId),
          eq(jobs.status, "running"),
        ),
      )
      .returning({ fileId: jobs.fileId }),
  );
  if (!status) return;
  tx.insert(jobLogs).values({ jobId: id, message: "Succeeded" }).run();
  tx.update(files)
    .set({ status: "done" })
    .where(and(eq(files.id, job.fileId), eq(files.status, "processing")))
    .run();
}

export function interruptJobs(
  tx: Tx,
  { reason, maxRetries, workerId, id, countAttempt = true }: Interruption,
) {
  const running = tx
    .select({ id: jobs.id, fileId: jobs.fileId, attempts: jobs.attempts })
    .from(jobs)
    .where(
      and(
        eq(jobs.status, "running"),
        workerId ? eq(jobs.workerId, workerId) : undefined,
        id ? eq(jobs.id, id) : undefined,
      ),
    )
    .all();
  return running.map((job) => {
    const status: Extract<JobStatus, "queued" | "failed"> =
      countAttempt && job.attempts > maxRetries ? "failed" : "queued";
    tx.update(jobs)
      .set(
        status === "failed"
          ? { status, error: reason, finishedAt: new Date() }
          : {
              status,
              attempts: countAttempt
                ? job.attempts
                : Math.max(job.attempts - 1, 0),
              workerId: null,
              progress: 0,
              error: null,
              startedAt: null,
            },
      )
      .where(eq(jobs.id, job.id))
      .run();
    tx.update(files)
      .set({ status })
      .where(and(eq(files.id, job.fileId), eq(files.status, "processing")))
      .run();
    tx.insert(jobLogs).values({ jobId: job.id, message: reason }).run();
    return { id: job.id, status };
  });
}

export function cancelJobs(tx: Tx, fileIds: FileId[]) {
  const cancelled: JobId[] = [];
  for (const part of chunk(fileIds, 500)) {
    const updated = tx
      .update(jobs)
      .set({ status: "cancelled", finishedAt: new Date() })
      .where(
        and(
          inArray(jobs.fileId, part),
          inArray(jobs.status, ["queued", "running"]),
        ),
      )
      .returning({ id: jobs.id })
      .all();
    cancelled.push(...updated.map((job) => job.id));
  }
  return cancelled;
}
