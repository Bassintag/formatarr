import type { Worker } from "@formatarr/contract";
import { formatDistanceToNow } from "date-fns";
import { q } from "@/orpc";

// TODO: confirm the image name once published (#39, #40)
const WORKER_IMAGE = "ghcr.io/bassintag/formatarr-worker";

export const workerListOptions = q.workers.list.queryOptions({
  input: { pageSize: 200 },
  select: (data) => data.items,
});

export function getWorkerCommand(token: string) {
  return [
    "docker run -d --name formatarr-worker",
    // TODO: point to the production API url once the api serves the web app (#38)
    `-e API_URL=${window.location.origin}`,
    `-e WORKER_TOKEN=${token}`,
    WORKER_IMAGE,
  ].join(" \\\n  ");
}

export function getWorkerActivity({ status, runningJobs, lastSeenAt }: Worker) {
  const count = runningJobs.length;
  if (count > 0) return `${count} ${count === 1 ? "job" : "jobs"} running`;
  if (status === "online") return undefined;
  if (!lastSeenAt) return "never seen";
  return `seen ${formatDistanceToNow(lastSeenAt, { addSuffix: true })}`;
}
