import fsp from "node:fs/promises";
import type {
  IntegrationId,
  Library,
  LibraryId,
  LibraryRule,
} from "@formatarr/contract";
import { ORPCError } from "@orpc/server";
import { and, eq, inArray, notInArray } from "drizzle-orm";
import type { Context } from "@/context";
import { integrations, libraryIntegrations, rules } from "@/db/schema";
import { orThrow, type Tx } from "@/lib/db";
import { libraryOptions } from "@/library/library.options";

export function findLibrary(context: Pick<Context, "db">, id: LibraryId) {
  return orThrow(
    context.db.query.libraries.findFirst({ ...libraryOptions, where: { id } }),
  ) as Library;
}

export async function assertDirectory(path: string) {
  const info = await fsp.stat(path).catch(() => null);
  if (!info?.isDirectory()) {
    throw new ORPCError("BAD_REQUEST", {
      message: `Path is not an existing directory: ${path}`,
    });
  }
}

export function setIntegrations(
  tx: Tx,
  libraryId: LibraryId,
  links: { id: IntegrationId }[],
) {
  const integrationIds = [...new Set(links.map((link) => link.id))];
  if (integrationIds.length > 0) {
    const found = tx
      .select({ id: integrations.id })
      .from(integrations)
      .where(inArray(integrations.id, integrationIds))
      .all();
    if (found.length !== integrationIds.length) {
      throw new ORPCError("BAD_REQUEST", {
        message: "Unknown integration id",
      });
    }
  }
  tx.delete(libraryIntegrations)
    .where(eq(libraryIntegrations.libraryId, libraryId))
    .run();
  if (integrationIds.length > 0) {
    tx.insert(libraryIntegrations)
      .values(
        integrationIds.map((integrationId) => ({ libraryId, integrationId })),
      )
      .run();
  }
}

export function setRules(tx: Tx, libraryId: LibraryId, items: LibraryRule[]) {
  const types = items.map((item) => item.type);
  if (types.length === 0) {
    tx.delete(rules).where(eq(rules.libraryId, libraryId)).run();
    return;
  }
  tx.delete(rules)
    .where(and(eq(rules.libraryId, libraryId), notInArray(rules.type, types)))
    .run();
  for (const item of items) {
    tx.insert(rules)
      .values({ ...item, libraryId })
      .onConflictDoUpdate({
        target: [rules.libraryId, rules.type],
        set: { enabled: item.enabled, value: item.value },
      })
      .run();
  }
}

export function assertCron(expression: string | null | undefined) {
  if (!expression) return;
  try {
    Bun.cron.parse(expression);
  } catch {
    throw new ORPCError("BAD_REQUEST", {
      message: `Invalid cron expression: ${expression}`,
    });
  }
}
