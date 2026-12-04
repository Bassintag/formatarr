import { randomBytes } from "node:crypto";
import type { WorkerId, WorkerStatus } from "@formatarr/contract";
import { eq } from "drizzle-orm";
import type { Context } from "@/context";
import { workers } from "@/db/schema";
import { orThrow, type Tx } from "@/lib/db";
import { workerOptions } from "@/worker/worker.options";

const TOKEN_PREFIX = "fmw_";

export function generateWorkerToken() {
  return `${TOKEN_PREFIX}${randomBytes(32).toString("base64url")}`;
}

export function hashWorkerToken(token: string) {
  return new Bun.CryptoHasher("sha256").update(token).digest("hex");
}

export function withStatus<T extends { id: WorkerId }>(
  context: Pick<Context, "workers">,
  worker: T,
) {
  const status: WorkerStatus = context.workers.isConnected(worker.id)
    ? "online"
    : "offline";
  return { ...worker, status };
}

export function findWorker(
  context: Pick<Context, "db" | "workers">,
  id: WorkerId,
) {
  const worker = orThrow(
    context.db.query.workers.findFirst({ ...workerOptions, where: { id } }),
  );
  return withStatus(context, worker);
}

export function touchWorker(db: Context["db"] | Tx, id: WorkerId) {
  db.update(workers)
    .set({ lastSeenAt: new Date() })
    .where(eq(workers.id, id))
    .run();
}
