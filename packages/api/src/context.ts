import type { AppEvent } from "@formatarr/contract";
import { MemoryPublisher } from "@orpc/publisher/memory";
import { migrate } from "drizzle-orm/bun-sqlite/migrator";
import { interruptJobs } from "@/job/job.status";
import { removeOrphanedPartials } from "@/job/transfer.lib";
import { createDb } from "@/lib/db";
import { createEnv } from "@/lib/env";
import { createLogger } from "@/lib/logger";
import { createWorkers } from "@/lib/workers";
import { createProbeRunner } from "@/probe/probe.lib";
import { createScanScheduler } from "@/scan/scan.scheduler";
import { createSettings } from "@/settings/settings";
import { expireJobs } from "@/task/task.lib";

const EXPIRY_INTERVAL_MS = 5000;

export function createPrimitiveContext() {
  const env = createEnv();

  return {
    env,
    db: createDb(env.DATABASE_URL),
    logger: createLogger(env.LOG_LEVEL),
    settings: createSettings(env.DATA_DIR),
    events: new MemoryPublisher<{ event: AppEvent }>(),
    probe: createProbeRunner(env.FFPROBE_PATH),
    workers: createWorkers(),
  };
}

export type PrimitiveContext = ReturnType<typeof createPrimitiveContext>;

export async function createContext() {
  const context = createPrimitiveContext();
  migrate(context.db, {
    migrationsFolder: context.env.MIGRATIONS_DIRECTORY,
  });
  const { maxRetries } = (await context.settings.read()).jobs;
  context.db.transaction((tx) =>
    interruptJobs(tx, {
      reason: "API restarted",
      maxRetries,
      countAttempt: false,
    }),
  );
  await removeOrphanedPartials(context);
  setInterval(() => {
    expireJobs(context).catch((err) =>
      context.logger.error({ err }, "job expiry failed"),
    );
  }, EXPIRY_INTERVAL_MS).unref();

  return {
    ...context,
    schedulers: {
      scan: await createScanScheduler(context),
    },
  };
}

export type Context = Awaited<ReturnType<typeof createContext>>;

export type RequestContext = Context & { request: Request };
