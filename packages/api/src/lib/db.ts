import { Database } from "bun:sqlite";
import { mkdirSync } from "node:fs";
import { dirname } from "node:path";
import type { Page, Pagination } from "@formatarr/contract";
import { ORPCError } from "@orpc/server";
import { and, count, type SQL, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/bun-sqlite";
import { relations } from "@/db/relations";

export function createDb(databaseUrl: string) {
  if (databaseUrl !== ":memory:") {
    mkdirSync(dirname(databaseUrl), { recursive: true });
  }
  const client = new Database(databaseUrl, { create: true });
  client.run("PRAGMA foreign_keys = ON");
  return drizzle({ client, relations });
}

export type Tx = Parameters<
  Parameters<ReturnType<typeof createDb>["transaction"]>[0]
>[0];

export function paginationOption(pagination: Pagination) {
  return {
    offset: pagination.page * pagination.pageSize,
    limit: pagination.pageSize,
  };
}

export type QueryOptions<
  TableT extends keyof ReturnType<typeof createDb>["query"],
> = Parameters<ReturnType<typeof createDb>["query"][TableT]["findMany"]>[0];

export type Where<TableT extends keyof ReturnType<typeof createDb>["query"]> =
  NonNullable<QueryOptions<TableT>>["where"];

export const totalOptions = { columns: {}, extras: { total: count() } };

export function toPage<T>(
  items: { sync(): T[] },
  totals: { sync(): { total: number } | undefined },
) {
  const { total } = orThrow(totals);
  return { items: items.sync(), total } satisfies Page<T>;
}

export function valueOrThrow<T>(value: T | null | undefined) {
  if (value == null) throw new ORPCError("NOT_FOUND");
  return value;
}

export function orThrow<T>(query: { sync(): T | null | undefined }) {
  return valueOrThrow(query.sync());
}

export function firstOrThrow<T>(query: { all(): T[] }) {
  return valueOrThrow(query.all()[0]);
}

export function hasChanges(changes: Record<string, unknown>) {
  return Object.values(changes).some((value) => value !== undefined);
}

export function buildWhere(conditions: (SQL | undefined)[]) {
  return and(...conditions) ?? sql`true`;
}
