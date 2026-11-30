import { ORPCError } from "@orpc/server";
import { issueTokens, verifyToken } from "@/auth/token";
import { orpc } from "@/lib/orpc";

const login = orpc.auth.login.handler(async ({ context, input }) => {
  const { auth } = await context.settings.read();
  const valid =
    auth.username !== "" &&
    auth.passwordHash !== "" &&
    input.username === auth.username &&
    (await Bun.password.verify(input.password, auth.passwordHash));
  if (!valid) throw new ORPCError("UNAUTHORIZED");

  return issueTokens(auth.username, auth.jwtSecret);
});

const refresh = orpc.auth.refresh.handler(async ({ context, input }) => {
  const { auth } = await context.settings.read();
  const user = await verifyToken("refresh", input.refreshToken, auth.jwtSecret);
  if (!user || user.username !== auth.username) {
    throw new ORPCError("UNAUTHORIZED");
  }

  return issueTokens(auth.username, auth.jwtSecret);
});

export const authRouter = orpc.auth.router({ login, refresh });
