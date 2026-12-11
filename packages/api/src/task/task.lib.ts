import { basename } from "node:path";
import type {
  JobId,
  JobStatus,
  JobUpdate,
  WorkerId,
} from "@formatarr/contract";
import { ORPCError } from "@orpc/server";
import { and, eq, lt } from "drizzle-orm";
import type { Context } from "@/context";
import { files, jobLogs, jobs, workers } from "@/db/schema";
import { getJob } from "@/job/job.query";
import {
  applyJobChanges,
  interruptJobs,
  publishJobStatus,
} from "@/job/job.status";
import { touchWorker } from "@/worker/worker.lib";
import { MAX_RUNNING_JOBS } from "@/worker/worker.options";

type TaskContext = Pick<Context, "db" | "events" | "workers">;

type WorkerContext = TaskContext;

type JobReport = Omit<JobUpdate, "progress" | "status"> & {
  progress: number;
  status?: Extract<JobStatus, "failed">;
};

export function claimTask(db: Context["db"], workerId: WorkerId) {
  return db.transaction((tx) => {
    const worker = tx.query.workers
      .findFirst({
        columns: { id: true, name: true },
        with: { runningJobs: { columns: { id: true } } },
        where: { id: workerId, enabled: true },
      })
      .sync();
    if (!worker || worker.runningJobs.length >= MAX_RUNNING_JOBS) return;
    const next = tx.query.jobs
      .findFirst({
        columns: { id: true, fileId: true, attempts: true },
        with: {
          file: { columns: { path: true, size: true, mediaInfo: true } },
        },
        where: {
          status: "queued",
          file: {
            ignored: false,
            mediaInfo: { isNotNull: true },
            library: { enabled: true },
          },
        },
        orderBy: { createdAt: "asc", id: "asc" },
      })
      .sync();
    if (!next?.file?.mediaInfo) return;
    const { path, size, mediaInfo } = next.file;
    const attempts = next.attempts + 1;
    tx.update(jobs)
      .set({ status: "running", workerId, attempts, startedAt: new Date() })
      .where(eq(jobs.id, next.id))
      .run();
    tx.insert(jobLogs)
      .values({
        jobId: next.id,
        message: `Attempt ${attempts} started on worker ${worker.name}`,
      })
      .run();
    tx.update(files)
      .set({ status: "processing" })
      .where(eq(files.id, next.fileId))
      .run();
    return {
      job: getJob(tx, next.id),
      fileName: basename(path),
      size,
      mediaInfo,
    };
  });
}

export async function dispatchTasks(context: TaskContext) {
  const tasks = context.workers.dispatch((id) => claimTask(context.db, id));
  await publishJobStatus(
    context.events,
    tasks.map((task) => ({ id: task.job.id, status: "running" })),
  );
}

export async function announceJob(
  context: TaskContext,
  id: JobId,
  status: JobStatus,
) {
  await publishJobStatus(context.events, [{ id, status }]);
  await dispatchTasks(context);
}

export async function updateJob(
  context: TaskContext & Pick<Context, "settings">,
  workerId: WorkerId,
  { id, progress, status, error = "Failed" }: JobReport,
) {
  const { maxRetries } = (await context.settings.read()).jobs;
  const interrupted = context.db.transaction((tx) => {
    applyJobChanges(tx, workerId, { id, progress });
    touchWorker(tx, workerId);
    if (!status) return;
    return interruptJobs(tx, { id, reason: error, maxRetries });
  });
  if (interrupted) {
    await publishJobStatus(context.events, interrupted);
    await dispatchTasks(context);
  } else {
    await context.events.publish("event", {
      type: "job.progress",
      id,
      progress,
    });
  }
  return getJob(context.db, id);
}

export async function expireJobs(
  context: TaskContext & Pick<Context, "settings">,
) {
  const { maxRetries, timeoutSeconds } = (await context.settings.read()).jobs;
  const deadline = new Date(Date.now() - timeoutSeconds * 1000);
  const expired = context.db.transaction((tx) =>
    tx
      .select({ id: jobs.id, workerId: workers.id })
      .from(jobs)
      .innerJoin(workers, eq(jobs.workerId, workers.id))
      .where(
        and(
          eq(jobs.status, "running"),
          lt(jobs.startedAt, deadline),
          lt(workers.lastSeenAt, deadline),
        ),
      )
      .all()
      .map((job) => ({
        workerId: job.workerId,
        interrupted: interruptJobs(tx, {
          id: job.id,
          reason: "Timed out",
          maxRetries,
        }),
      })),
  );
  if (expired.length === 0) return;
  for (const { workerId } of expired) {
    context.workers.disconnect(workerId);
    await context.workers.close(workerId);
  }
  await publishJobStatus(
    context.events,
    expired.flatMap((job) => job.interrupted),
  );
  await dispatchTasks(context);
}

export async function connectWorker(
  context: WorkerContext,
  id: WorkerId,
  signal?: AbortSignal,
) {
  const messages = context.workers.connect(id, signal);
  if (!messages) throw new ORPCError("CONFLICT");
  touchWorker(context.db, id);
  await context.events.publish("event", { type: "worker.connected", id });
  return messages;
}

export async function disconnectWorker(
  context: WorkerContext & Pick<Context, "settings">,
  id: WorkerId,
) {
  context.workers.disconnect(id);
  const { maxRetries } = (await context.settings.read()).jobs;
  const interrupted = context.db.transaction((tx) => {
    touchWorker(tx, id);
    return interruptJobs(tx, {
      workerId: id,
      reason: "Worker disconnected",
      maxRetries,
      countAttempt: false,
    });
  });
  await publishJobStatus(context.events, interrupted);
  await context.events.publish("event", { type: "worker.disconnected", id });
  await dispatchTasks(context);
}
