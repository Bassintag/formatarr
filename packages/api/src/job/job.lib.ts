import type {
  FileId,
  Job,
  JobDetails,
  JobId,
  LibraryId,
  MediaInfo,
  RuleId,
  RuleValue,
} from "@formatarr/contract";
import { ORPCError } from "@orpc/server";
import { and, asc, eq, inArray, isNotNull } from "drizzle-orm";
import type { Context } from "@/context";
import { files, jobRules, jobs, rules as rulesTable } from "@/db/schema";
import { jobDetailsOptions, jobOptions } from "@/job/job.options";
import { firstOrThrow, orThrow, type Tx } from "@/lib/db";
import { appendJobLog } from "@/log/log.lib";
import { probeFiles } from "@/probe/probe.lib";
import { findUnmetRules } from "@/rules/rule.lib";
import { announceJob, dispatchTasks, publishJobStatus } from "@/task/task.lib";

export const JOB_CHUNK_SIZE = 500;

export function getJob(db: Context["db"] | Tx, id: JobId) {
  return orThrow(
    db.query.jobs.findFirst({ ...jobOptions, where: { id } }).sync(),
  ) as Job;
}

export function getJobDetails(db: Context["db"], id: JobId) {
  return orThrow(
    db.query.jobs.findFirst({ ...jobDetailsOptions, where: { id } }).sync(),
  ) as JobDetails;
}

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
        .returning({ fileId: jobs.fileId })
        .all(),
    );
    releaseFile(tx, job.fileId);
    appendJobLog(tx, id, "Cancelled");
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
        .returning({ fileId: jobs.fileId, status: jobs.status })
        .all(),
    );
    if (job.status === "queued" || job.status === "running") {
      releaseFile(tx, job.fileId);
    }
  });
  await dispatchTasks(context);
}

export function evaluableFiles(table: typeof files, libraryId: LibraryId) {
  return and(
    eq(table.libraryId, libraryId),
    inArray(table.status, ["pending", "done"]),
    eq(table.ignored, false),
    isNotNull(table.mediaInfo),
  );
}

export async function createJobsForFiles(
  context: Pick<Context, "db" | "events" | "logger" | "workers">,
  ids: FileId[],
) {
  const { db, events } = context;
  const createdJobs: JobId[] = [];
  const rulesByLibrary = new Map<LibraryId, (RuleValue & { id: RuleId })[]>();

  db.transaction((tx) => {
    for (let start = 0; start < ids.length; start += JOB_CHUNK_SIZE) {
      const candidates = tx
        .select({
          id: files.id,
          libraryId: files.libraryId,
          mediaInfo: files.mediaInfo,
        })
        .from(files)
        .where(
          and(
            inArray(files.id, ids.slice(start, start + JOB_CHUNK_SIZE)),
            eq(files.status, "pending"),
            eq(files.ignored, false),
            isNotNull(files.mediaInfo),
          ),
        )
        .all();

      for (const file of candidates) {
        let rules = rulesByLibrary.get(file.libraryId);
        if (!rules) {
          rules = tx
            .select({
              id: rulesTable.id,
              type: rulesTable.type,
              value: rulesTable.value,
            })
            .from(rulesTable)
            .where(
              and(
                eq(rulesTable.libraryId, file.libraryId),
                eq(rulesTable.enabled, true),
              ),
            )
            .orderBy(asc(rulesTable.id))
            .all() as (RuleValue & { id: RuleId })[];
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
        const job = tx
          .insert(jobs)
          .values({ fileId: file.id })
          .returning({ id: jobs.id })
          .get();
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

  await publishJobStatus(events, createdJobs, "queued");
  if (createdJobs.length > 0) await dispatchTasks(context);

  return createdJobs;
}

export async function createJob(
  context: Pick<
    Context,
    "db" | "env" | "events" | "logger" | "probe" | "workers"
  >,
  fileId: FileId,
) {
  const { db } = context;
  const file = db.transaction((tx) => {
    const file = orThrow(
      tx.query.files
        .findFirst({
          columns: { mediaInfo: true },
          with: {
            jobs: {
              columns: { id: true },
              where: { status: { in: ["queued", "running"] } },
            },
          },
          where: { id: fileId },
        })
        .sync(),
    );
    if (file.jobs.length > 0) {
      throw new ORPCError("CONFLICT", {
        message: "File already has an active job",
      });
    }
    tx.update(files)
      .set({ status: "pending" })
      .where(eq(files.id, fileId))
      .run();
    return file;
  });
  if (!file.mediaInfo) await probeFiles(context, [fileId]);
  const [id] = await createJobsForFiles(context, [fileId]);
  if (!id) {
    throw new ORPCError("CONFLICT", {
      message: "No job to create for this file",
    });
  }
  return getJob(db, id);
}

export async function reevaluateLibrary(
  context: Pick<Context, "db" | "events" | "logger" | "workers">,
  libraryId: LibraryId,
) {
  const ids = context.db.transaction((tx) => {
    const candidates = tx
      .select({ id: files.id, status: files.status })
      .from(files)
      .where(evaluableFiles(files, libraryId))
      .all();
    const reset = candidates
      .filter((file) => file.status === "done")
      .map((file) => file.id);
    for (let start = 0; start < reset.length; start += JOB_CHUNK_SIZE) {
      tx.update(files)
        .set({ status: "pending" })
        .where(inArray(files.id, reset.slice(start, start + JOB_CHUNK_SIZE)))
        .run();
    }
    return candidates.map((file) => file.id);
  });

  return createJobsForFiles(context, ids);
}
