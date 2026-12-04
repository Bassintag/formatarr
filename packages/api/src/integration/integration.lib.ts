import type { IntegrationId } from "@formatarr/contract";
import type { Context } from "@/context";
import { integrationOptions } from "@/integration/integration.options";
import { orThrow } from "@/lib/db";

export function findIntegration(
  context: Pick<Context, "db">,
  id: IntegrationId,
) {
  return orThrow(
    context.db.query.integrations.findFirst({
      ...integrationOptions,
      where: { id },
    }),
  );
}
