import { VERSION } from "@formatarr/contract/version";
import { orpc } from "@/lib/orpc";

const check = orpc.health.check.handler(() => {
  return { status: "ok", time: new Date(), version: VERSION };
});

export const healthRouter = orpc.health.router({ check });
