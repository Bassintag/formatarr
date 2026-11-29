import type { JobDetails } from "@formatarr/contract";
import { ORPCError } from "@orpc/server";
import { count, eq, inArray, type SQL, sql } from "drizzle-orm";
import { userAuth, userOrWorkerAuth, workerAuth } from "@/auth/auth.middleware";
import { jobs } from "@/db/schema";
import { cancelJob, createJob, getJobDetails, removeJob } from "@/job/job.lib";
import { jobDetailsOptions } from "@/job/job.options";
import { openSource, receiveResult } from "@/job/transfer.lib";
import { buildWhere, paginationOption, toPage } from "@/lib/db";
import { orpc } from "@/lib/orpc";
import { createLog, logs } from "@/log/log.router";
import { updateJob } from "@/task/task.lib";

const list = orpc.jobs.use(userAuth).list.handler(({ context, input }) => {
  function where(table: typeof jobs) {
    const conditions: SQL[] = [];
    if (input.status) {
      conditions.push(inArray(table.status, input.status));
    }
    if (input.workerId) {
      conditions.push(eq(table.workerId, input.workerId));
    }
    if (input.fileId) {
      conditions.push(eq(table.fileId, input.fileId));
    }
    return buildWhere(conditions);
  }

  const page = toPage(
    context.db.query.jobs
      .findMany({
        ...jobDetailsOptions,
        where: { RAW: where },
        orderBy: (table) => [
          sql`${table.status} <> 'queued'`,
          sql`case when ${table.status} = 'queued' then ${table.id} end`,
          sql`${table.finishedAt} desc`,
          sql`${table.id}`,
        ],
        ...paginationOption(input),
      })
      .sync(),
    context.db.select({ total: count() }).from(jobs).where(where(jobs)).all(),
  );
  return { ...page, items: page.items as JobDetails[] };
});

const create = orpc.jobs.use(userAuth).create.handler(({ context, input }) => {
  return createJob(context, input.fileId);
});

const get = orpc.jobs.use(userAuth).get.handler(({ context, input }) => {
  return getJobDetails(context.db, input.id);
});

const update = orpc.jobs
  .use(userOrWorkerAuth)
  .update.handler(({ context, input }) => {
    const { actor } = context;
    const { id, progress, status, error } = input;
    if (actor.kind === "user") {
      if (
        status !== "cancelled" ||
        progress !== undefined ||
        error !== undefined
      ) {
        throw new ORPCError("FORBIDDEN", {
          message: "Users can only cancel a job",
        });
      }
      return cancelJob(context, id);
    }
    if (status === "cancelled") {
      throw new ORPCError("FORBIDDEN", {
        message: "Workers cannot cancel a job",
      });
    }
    if (progress === undefined) {
      throw new ORPCError("BAD_REQUEST", { message: "Progress is required" });
    }
    return updateJob(context, actor.id, { id, progress, status, error });
  });

const source = orpc.jobs
  .use(workerAuth)
  .source.handler(({ context, input }) => {
    return openSource(context, context.worker.id, input.id);
  });

const result = orpc.jobs
  .use(workerAuth)
  .result.handler(({ context, input }) => {
    return receiveResult(context, context.worker.id, {
      id: input.params.id,
      size: input.query.size,
      body: input.body,
    });
  });

const remove = orpc.jobs.use(userAuth).remove.handler(({ context, input }) => {
  return removeJob(context, input.id);
});

export const jobsRouter = orpc.jobs.router({
  list,
  create,
  get,
  logs,
  createLog,
  update,
  source,
  result,
  remove,
});
