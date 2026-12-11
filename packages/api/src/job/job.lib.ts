import type {
  FileId,
  JobId,
  LibraryId,
  MediaInfo,
  RuleId,
  RuleValue,
} from "@formatarr/contract";
import { ORPCError } from "@orpc/server";
import { and, asc, eq, inArray, isNotNull } from "drizzle-orm";
import { chunk } from "es-toolkit";
import type { Context } from "@/context";
import {
  files,
  jobLogs,
  jobRules,
  jobs,
  rules as rulesTable,
} from "@/db/schema";
import { getJob } from "@/job/job.query";
import { publishJobStatus } from "@/job/job.status";
import { firstOrThrow, orThrow, type Tx } from "@/lib/db";
import { probeFiles } from "@/probe/probe.lib";
import { findUnmetRules } from "@/rules/rule.lib";
import { announceJob, dispatchTasks } from "@/task/task.lib";

function releaseFile(tx: Tx, fileId: FileId) {
  tx.update(files)
    .set({ status: "pending" })
    .where(
      and(
        eq(files.id, fileId),
        inArray(files.status, ["queued", "processing"]),
      ),
    )
    .run();
}

export async function cancelJob(
  context: Pick<Context, "db" | "events" | "workers">,
  id: JobId,
) {
  context.db.transaction((tx) => {
    const job = firstOrThrow(
      tx
        .update(jobs)
        .set({ status: "cancelled", finishedAt: new Date() })
        .where(
          and(eq(jobs.id, id), inArray(jobs.status, ["queued", "running"])),
        )
        .returning({ fileId: jobs.fileId }),
    );
    releaseFile(tx, job.fileId);
    tx.insert(jobLogs).values({ jobId: id, message: "Cancelled" }).run();
  });
  await announceJob(context, id, "cancelled");
  return getJob(context.db, id);
}

export async function removeJob(
  context: Pick<Context, "db" | "events" | "workers">,
  id: JobId,
) {
  context.db.transaction((tx) => {
    const job = firstOrThrow(
      tx
        .delete(jobs)
        .where(eq(jobs.id, id))
        .returning({ fileId: jobs.fileId, status: jobs.status }),
    );
    if (job.status === "queued" || job.status === "running") {
      releaseFile(tx, job.fileId);
    }
  });
  await dispatchTasks(context);
}

function evaluableFiles(table: typeof files, libraryId: LibraryId) {
  return and(
    eq(table.libraryId, libraryId),
    inArray(table.status, ["pending", "done"]),
    eq(table.ignored, false),
    isNotNull(table.mediaInfo),
  );
}

function selectEnabledRules(tx: Tx, libraryId: LibraryId) {
  return tx
    .select({
      id: rulesTable.id,
      type: rulesTable.type,
      value: rulesTable.value,
    })
    .from(rulesTable)
    .where(
      and(eq(rulesTable.libraryId, libraryId), eq(rulesTable.enabled, true)),
    )
    .orderBy(asc(rulesTable.id))
    .all() as (RuleValue & { id: RuleId })[];
}

export async function createJobsForFiles(
  context: Pick<Context, "db" | "events" | "logger" | "workers">,
  ids: FileId[],
) {
  const { db, events } = context;
  const createdJobs: JobId[] = [];
  const rulesByLibrary = new Map<LibraryId, (RuleValue & { id: RuleId })[]>();

  db.transaction((tx) => {
    for (const part of chunk(ids, 500)) {
      const candidates = tx
        .select({
          id: files.id,
          libraryId: files.libraryId,
          mediaInfo: files.mediaInfo,
        })
        .from(files)
        .where(
          and(
            inArray(files.id, part),
            eq(files.status, "pending"),
            eq(files.ignored, false),
            isNotNull(files.mediaInfo),
          ),
        )
        .all();

      for (const file of candidates) {
        let rules = rulesByLibrary.get(file.libraryId);
        if (!rules) {
          rules = selectEnabledRules(tx, file.libraryId);
          rulesByLibrary.set(file.libraryId, rules);
        }
        const unmet = findUnmetRules(rules, file.mediaInfo as MediaInfo);
        if (unmet.length === 0) {
          tx.update(files)
            .set({ status: "done" })
            .where(eq(files.id, file.id))
            .run();
          continue;
        }
        const queued = {
          status: "queued" as const,
          workerId: null,
          progress: 0,
          attempts: 0,
          error: null,
          createdAt: new Date(),
          startedAt: null,
          finishedAt: null,
        };
        const job = tx
          .insert(jobs)
          .values({ fileId: file.id, ...queued })
          .onConflictDoUpdate({ target: jobs.fileId, set: queued })
          .returning({ id: jobs.id })
          .get();
        tx.delete(jobLogs).where(eq(jobLogs.jobId, job.id)).run();
        tx.delete(jobRules).where(eq(jobRules.jobId, job.id)).run();
        tx.insert(jobRules)
          .values(unmet.map((rule) => ({ jobId: job.id, ruleId: rule.id })))
          .run();
        tx.update(files)
          .set({ status: "queued" })
          .where(eq(files.id, file.id))
          .run();
        createdJobs.push(job.id);
      }
    }
  });

  await publishJobStatus(
    events,
    createdJobs.map((id) => ({ id, status: "queued" })),
  );
  if (createdJobs.length > 0) await dispatchTasks(context);

  return createdJobs;
}

export async function retryJob(
  context: Pick<
    Context,
    "db" | "env" | "events" | "logger" | "probe" | "workers"
  >,
  id: JobId,
) {
  const { db } = context;
  const file = db.transaction((tx) => {
    const file = orThrow(
      tx.query.files.findFirst({
        columns: { id: true, mediaInfo: true },
        where: { jobs: { id, status: { in: ["failed", "cancelled"] } } },
      }),
    );
    tx.update(files)
      .set({ status: "pending" })
      .where(eq(files.id, file.id))
      .run();
    return file;
  });
  if (!file.mediaInfo) await probeFiles(context, [file.id]);
  const [queued] = await createJobsForFiles(context, [file.id]);
  if (!queued) await completeSatisfiedJob(context, id, file.id);
  return getJob(db, id);
}

async function completeSatisfiedJob(
  context: Pick<Context, "db" | "events">,
  id: JobId,
  fileId: FileId,
) {
  context.db.transaction((tx) => {
    const file = tx.query.files
      .findFirst({
        columns: { id: true },
        where: { id: fileId, status: "done" },
      })
      .sync();
    if (!file) {
      throw new ORPCError("CONFLICT", {
        message: "Nothing to retry for this file",
      });
    }
    tx.update(jobs)
      .set({
        status: "succeeded",
        progress: 100,
        error: null,
        finishedAt: new Date(),
      })
      .where(eq(jobs.id, id))
      .run();
    tx.delete(jobRules).where(eq(jobRules.jobId, id)).run();
    tx.insert(jobLogs)
      .values({ jobId: id, message: "Succeeded: rules already satisfied" })
      .run();
  });
  await publishJobStatus(context.events, [{ id, status: "succeeded" }]);
}

export async function reevaluateLibrary(
  context: Pick<Context, "db" | "events" | "logger" | "workers">,
  libraryId: LibraryId,
) {
  const { ids, cancelled } = context.db.transaction((tx) => {
    const candidates = tx
      .select({ id: files.id })
      .from(files)
      .where(evaluableFiles(files, libraryId))
      .all();
    tx.update(files)
      .set({ status: "pending" })
      .where(and(evaluableFiles(files, libraryId), eq(files.status, "done")))
      .run();
    return {
      ids: candidates.map((file) => file.id),
      cancelled: revalidateQueuedJobs(tx, libraryId),
    };
  });

  await publishJobStatus(
    context.events,
    cancelled.map((id) => ({ id, status: "cancelled" })),
  );
  return createJobsForFiles(context, ids);
}

function revalidateQueuedJobs(tx: Tx, libraryId: LibraryId) {
  const cancelled: JobId[] = [];
  const rules = selectEnabledRules(tx, libraryId);
  const queued = tx
    .select({
      id: jobs.id,
      fileId: jobs.fileId,
      mediaInfo: files.mediaInfo,
    })
    .from(jobs)
    .innerJoin(files, eq(files.id, jobs.fileId))
    .where(and(eq(files.libraryId, libraryId), eq(jobs.status, "queued")))
    .all();

  for (const job of queued) {
    if (!job.mediaInfo) continue;
    const unmet = findUnmetRules(rules, job.mediaInfo as MediaInfo);
    if (unmet.length === 0) {
      tx.update(jobs)
        .set({ status: "cancelled", finishedAt: new Date() })
        .where(eq(jobs.id, job.id))
        .run();
      tx.update(files)
        .set({ status: "done" })
        .where(eq(files.id, job.fileId))
        .run();
      tx.insert(jobLogs)
        .values({ jobId: job.id, message: "Cancelled: rules satisfied" })
        .run();
      cancelled.push(job.id);
      continue;
    }
    const current = tx
      .select({ ruleId: jobRules.ruleId })
      .from(jobRules)
      .where(eq(jobRules.jobId, job.id))
      .all()
      .map((row) => row.ruleId);
    const next = unmet.map((rule) => rule.id);
    if (
      current.length === next.length &&
      next.every((id) => current.includes(id))
    ) {
      continue;
    }
    tx.delete(jobRules).where(eq(jobRules.jobId, job.id)).run();
    tx.insert(jobRules)
      .values(next.map((ruleId) => ({ jobId: job.id, ruleId })))
      .run();
  }
  return cancelled;
}
