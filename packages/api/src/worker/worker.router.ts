import { eq } from "drizzle-orm";
import { userAuth } from "@/auth/auth.middleware";
import { workers } from "@/db/schema";
import { interruptJobs, publishJobStatus } from "@/job/job.status";
import { firstOrThrow, hasChanges } from "@/lib/db";
import { orpc } from "@/lib/orpc";
import { dispatchTasks } from "@/task/task.lib";
import {
  findWorker,
  generateWorkerToken,
  hashWorkerToken,
  withStatus,
} from "@/worker/worker.lib";
import { workerOptions } from "@/worker/worker.options";

const userBase = orpc.workers.use(userAuth);

const list = userBase.list.handler(({ context }) => {
  return context.db.query.workers
    .findMany({ ...workerOptions, orderBy: { id: "asc" } })
    .sync()
    .map((worker) => withStatus(context, worker));
});

const create = userBase.create.handler(({ context, input }) => {
  const token = generateWorkerToken();
  const created = firstOrThrow(
    context.db
      .insert(workers)
      .values({
        name: input.name,
        tokenHash: hashWorkerToken(token),
      })
      .returning({ id: workers.id }),
  );
  return { ...findWorker(context, created.id), token };
});

const get = userBase.get.handler(({ context, input }) => {
  return findWorker(context, input.id);
});

const update = userBase.update.handler(async ({ context, input }) => {
  const { id, ...changes } = input;
  if (hasChanges(changes)) {
    firstOrThrow(
      context.db
        .update(workers)
        .set(changes)
        .where(eq(workers.id, id))
        .returning({ id: workers.id }),
    );
    if (changes.enabled === false) await context.workers.close(id);
  }
  return findWorker(context, id);
});

const remove = userBase.remove.handler(async ({ context, input }) => {
  const { maxRetries } = (await context.settings.read()).jobs;
  const interrupted = context.db.transaction((tx) => {
    const interrupted = interruptJobs(tx, {
      workerId: input.id,
      reason: "Worker removed",
      maxRetries,
      countAttempt: false,
    });
    firstOrThrow(
      tx
        .delete(workers)
        .where(eq(workers.id, input.id))
        .returning({ id: workers.id }),
    );
    return interrupted;
  });
  await context.workers.close(input.id);
  await publishJobStatus(context.events, interrupted);
  if (interrupted.length > 0) await dispatchTasks(context);
});

const regenerateToken = userBase.regenerateToken.handler(
  async ({ context, input }) => {
    const token = generateWorkerToken();
    firstOrThrow(
      context.db
        .update(workers)
        .set({ tokenHash: hashWorkerToken(token) })
        .where(eq(workers.id, input.id))
        .returning({ id: workers.id }),
    );
    await context.workers.close(input.id);
    return { token };
  },
);

export const workersRouter = orpc.workers.router({
  list,
  create,
  get,
  update,
  remove,
  regenerateToken,
});
