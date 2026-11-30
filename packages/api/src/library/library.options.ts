import { type FileStatus, FileStatusSchema } from "@formatarr/contract";
import { type SQLWrapper, sql } from "drizzle-orm";
import { files } from "@/db/schema";
import type { QueryOptions } from "@/lib/db";
import { ruleOptions } from "@/rules/rule.options";

function countFiles(libraryId: SQLWrapper) {
  const entries = FileStatusSchema.options.map(
    (status) =>
      sql`${status}, count(*) filter (where ${files.status} = ${status})`,
  );
  return sql`select json_object(${sql.join(entries, sql`, `)}) from ${files} where ${files.libraryId} = ${libraryId}`.mapWith(
    (value): Record<FileStatus, number> => JSON.parse(String(value)),
  );
}

export const libraryOptions = {
  columns: {
    id: true,
    name: true,
    path: true,
    enabled: true,
    scanCron: true,
    watch: true,
  },
  extras: {
    fileCounts: (table) => countFiles(table.id),
  },
  with: {
    integrations: {
      columns: { id: true },
    },
    rules: {
      ...ruleOptions,
      orderBy: { id: "asc" },
    },
  },
} satisfies QueryOptions<"libraries">;
