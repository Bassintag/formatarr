import { eq } from "drizzle-orm";
import { userAuth } from "@/auth/auth.middleware";
import { integrations } from "@/db/schema";
import { testConnection } from "@/integration/arr.lib";
import { findIntegration } from "@/integration/integration.lib";
import { integrationOptions } from "@/integration/integration.options";
import { firstOrThrow, hasChanges } from "@/lib/db";
import { orpc } from "@/lib/orpc";

const userIntegrations = orpc.integrations.use(userAuth);

const list = userIntegrations.list.handler(({ context }) => {
  return context.db.query.integrations
    .findMany({ ...integrationOptions, orderBy: { id: "asc" } })
    .sync();
});

const create = userIntegrations.create.handler(({ context, input }) => {
  return firstOrThrow(
    context.db.insert(integrations).values(input).returning(),
  );
});

const get = userIntegrations.get.handler(({ context, input }) => {
  return findIntegration(context, input.id);
});

const update = userIntegrations.update.handler(({ context, input }) => {
  const { id, ...changes } = input;
  if (hasChanges(changes)) {
    firstOrThrow(
      context.db
        .update(integrations)
        .set(changes)
        .where(eq(integrations.id, id))
        .returning({ id: integrations.id }),
    );
  }
  return findIntegration(context, id);
});

const remove = userIntegrations.remove.handler(({ context, input }) => {
  firstOrThrow(
    context.db
      .delete(integrations)
      .where(eq(integrations.id, input.id))
      .returning({ id: integrations.id }),
  );
});

const test = userIntegrations.test.handler(({ context, input }) => {
  return testConnection(findIntegration(context, input.id));
});

export const integrationsRouter = orpc.integrations.router({
  list,
  create,
  get,
  update,
  remove,
  test,
});
