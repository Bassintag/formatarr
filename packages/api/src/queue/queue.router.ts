import { type JobStatus, JobStatusSchema } from "@formatarr/contract";
import { count } from "drizzle-orm";
import { userAuth } from "@/auth/auth.middleware";
import { jobs } from "@/db/schema";
import { orpc } from "@/lib/orpc";

const userQueue = orpc.queue.use(userAuth);

const get = userQueue.get.handler(({ context }) => {
  const rows = context.db
    .select({ status: jobs.status, total: count() })
    .from(jobs)
    .groupBy(jobs.status)
    .all();
  const totals = new Map(rows.map(({ status, total }) => [status, total]));
  const jobCounts = Object.fromEntries(
    JobStatusSchema.options.map((status) => [status, totals.get(status) ?? 0]),
  ) as Record<JobStatus, number>;

  return { jobCounts };
});

export const queueRouter = orpc.queue.router({ get });
