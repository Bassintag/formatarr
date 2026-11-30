import { ORPCError } from "@orpc/server";
import { issueTokens } from "@/auth/token";
import { orpc } from "@/lib/orpc";

const get = orpc.setup.get.handler(async ({ context }) => {
  const { auth } = await context.settings.read();
  return { complete: Boolean(auth.username) };
});

const create = orpc.setup.create.handler(async ({ context, input }) => {
  const { auth } = await context.settings.read();
  if (auth.username) throw new ORPCError("CONFLICT");

  const passwordHash = await Bun.password.hash(input.password);
  const updated = await context.settings.update({
    auth: { username: input.username, passwordHash },
  });
  const tokens = await issueTokens(input.username, updated.auth.jwtSecret);
  return { ...tokens, complete: true };
});

export const setupRouter = orpc.setup.router({ get, create });
