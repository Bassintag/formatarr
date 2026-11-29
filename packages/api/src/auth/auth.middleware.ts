import { timingSafeEqual } from "node:crypto";
import type { WorkerId } from "@formatarr/contract";
import { ORPCError, os } from "@orpc/server";
import { eq } from "drizzle-orm";
import { verifyToken } from "@/auth/token";
import type { RequestContext } from "@/context";
import { workers } from "@/db/schema";
import { hashWorkerToken } from "@/worker/worker.lib";

type AuthUser = { username: string };
export type AuthWorker = { id: WorkerId };
export type Actor =
  | ({ kind: "user" } & AuthUser)
  | ({ kind: "worker" } & AuthWorker);

const base = os.$context<RequestContext>();

function safeEqual(a: string, b: string) {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && timingSafeEqual(left, right);
}

function bearerToken(headers: Headers) {
  return headers.get("authorization")?.match(/^Bearer (.+)$/i)?.[1];
}

async function findUser(context: RequestContext) {
  const { headers } = context.request;
  const auth = (await context.settings.read()).auth;

  const apiKey = headers.get("x-api-key");
  if (apiKey && safeEqual(apiKey, auth.apiKey)) {
    const user: AuthUser = { username: "api-key" };
    return user;
  }

  const bearer = bearerToken(headers);
  if (bearer) return verifyToken("access", bearer, auth.jwtSecret);
}

function findWorker(context: RequestContext) {
  const bearer = bearerToken(context.request.headers);
  if (!bearer) return;
  const row = context.db
    .select({ id: workers.id, enabled: workers.enabled })
    .from(workers)
    .where(eq(workers.tokenHash, hashWorkerToken(bearer)))
    .get();
  if (!row?.enabled) return;
  const worker: AuthWorker = { id: row.id };
  return worker;
}

async function findActor(context: RequestContext): Promise<Actor | undefined> {
  const worker = findWorker(context);
  if (worker) return { kind: "worker", ...worker };
  const user = await findUser(context);
  if (user) return { kind: "user", ...user };
}

export const userAuth = base.middleware(async ({ context, next }) => {
  const user = await findUser(context);
  if (!user) throw new ORPCError("UNAUTHORIZED");
  return next({ context: { user } });
});

export const workerAuth = base.middleware(({ context, next }) => {
  const worker = findWorker(context);
  if (!worker) throw new ORPCError("UNAUTHORIZED");
  return next({ context: { worker } });
});

export const userOrWorkerAuth = base.middleware(async ({ context, next }) => {
  const actor = await findActor(context);
  if (!actor) throw new ORPCError("UNAUTHORIZED");
  return next({ context: { actor } });
});
