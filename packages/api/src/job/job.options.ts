import type { QueryOptions } from "@/lib/db";
import { ruleOptions } from "@/rules/rule.options";

export const jobOptions = {
  columns: {
    id: true,
    fileId: true,
    workerId: true,
    status: true,
    progress: true,
    attempts: true,
    error: true,
    createdAt: true,
    startedAt: true,
    finishedAt: true,
  },
  with: { rules: ruleOptions },
} satisfies QueryOptions<"jobs">;

export const jobDetailsOptions = {
  columns: jobOptions.columns,
  with: {
    ...jobOptions.with,
    file: {
      columns: { path: true, size: true, mediaInfo: true },
      with: { library: { columns: { name: true } } },
    },
    worker: { columns: { name: true } },
  },
} satisfies QueryOptions<"jobs">;

export const jobLogOptions = {
  columns: { message: true, createdAt: true },
} satisfies QueryOptions<"jobLogs">;
