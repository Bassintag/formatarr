import { createReadStream } from "node:fs";
import { Readable } from "node:stream";
import type { JobDetails } from "@formatarr/contract";
import { ORPCError } from "@orpc/server";
import { EmptyFilter, sql } from "drizzle-orm";
import { actorAuth, userAuth, workerAuth } from "@/auth/auth.middleware";
import { jobLogs } from "@/db/schema";
import { cancelJob, removeJob, retryJob } from "@/job/job.lib";
import { jobDetailsOptions, jobLogOptions } from "@/job/job.options";
import { getJob, getJobDetails } from "@/job/job.query";
import { receiveResult } from "@/job/transfer.lib";
import {
  orThrow,
  paginationOption,
  toPage,
  totalOptions,
  type Where,
} from "@/lib/db";
import { orpc } from "@/lib/orpc";
import { updateJob } from "@/task/task.lib";

const userBase = orpc.jobs.use(userAuth);
const workerBase = orpc.jobs.use(workerAuth);
const actorBase = orpc.jobs.use(actorAuth);

const list = userBase.list.handler(({ context, input }) => {
  const where: Where<"jobs"> = {
    workerId: input.workerId ?? EmptyFilter,
    fileId: input.fileId ?? EmptyFilter,
  };
  if (input.status) where.status = { in: input.status };
  const page = toPage(
    context.db.query.jobs.findMany({
      ...jobDetailsOptions,
      where,
      orderBy: (table) => [
        sql`${table.status} <> 'queued'`,
        sql`case when ${table.status} = 'queued' then ${table.createdAt} end`,
        sql`${table.finishedAt} desc`,
        sql`${table.id}`,
      ],
      ...paginationOption(input),
    }),
    context.db.query.jobs.findFirst({ ...totalOptions, where }),
  );
  return { ...page, items: page.items as JobDetails[] };
});

const get = userBase.get.handler(({ context, input }) => {
  return getJobDetails(context.db, input.id);
});

const update = actorBase.update.handler(({ context, input }) => {
  const { actor } = context;
  const { id, progress, status, error } = input;
  if (actor.kind === "user") {
    if (
      (status !== "cancelled" && status !== "queued") ||
      progress !== undefined ||
      error !== undefined
    ) {
      throw new ORPCError("FORBIDDEN", {
        message: "Users can only cancel or retry a job",
      });
    }
    return status === "queued" ? retryJob(context, id) : cancelJob(context, id);
  }
  if (status === "cancelled" || status === "queued") {
    throw new ORPCError("FORBIDDEN", {
      message: "Workers can only report a failure",
    });
  }
  if (progress === undefined) {
    throw new ORPCError("BAD_REQUEST", { message: "Progress is required" });
  }
  return updateJob(context, actor.id, { id, progress, status, error });
});

const remove = userBase.remove.handler(({ context, input }) => {
  return removeJob(context, input.id);
});

const listLogs = userBase.listLogs.handler(({ context, input }) => {
  getJob(context.db, input.id);
  return context.db.query.jobLogs.findMany({
    ...jobLogOptions,
    where: { jobId: input.id },
    orderBy: { id: "asc" },
  });
});

const createLog = workerBase.createLog.handler(({ context, input }) => {
  const job = orThrow(
    context.db.query.jobs.findFirst({
      columns: { id: true },
      where: { id: input.id, workerId: context.worker.id, status: "running" },
    }),
  );
  context.db
    .insert(jobLogs)
    .values({ jobId: job.id, message: input.message })
    .run();
});

const getSource = workerBase.getSource.handler(async ({ context, input }) => {
  const file = orThrow(
    context.db.query.files.findFirst({
      columns: { path: true },
      where: {
        jobs: {
          id: input.id,
          workerId: context.worker.id,
          status: "running",
        },
      },
    }),
  );
  const source = Bun.file(file.path);
  if (!(await source.exists())) throw new ORPCError("NOT_FOUND");
  if (input.offset > source.size) throw new ORPCError("BAD_REQUEST");
  return Readable.toWeb(
    createReadStream(file.path, {
      start: input.offset,
      highWaterMark: 1024 * 1024,
    }),
  );
});

const setResult = workerBase.setResult.handler(({ context, input }) => {
  return receiveResult(context, context.worker.id, {
    id: input.params.id,
    size: input.query.size,
    body: input.body,
  });
});

export const jobsRouter = orpc.jobs.router({
  list,
  get,
  update,
  remove,
  listLogs,
  createLog,
  getSource,
  setResult,
});
