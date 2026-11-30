import type { Worker } from "@formatarr/contract";
import { formatDistanceToNow } from "date-fns";
import { m } from "@/paraglide/messages.js";

// TODO: confirm the image name once published (#39, #40)
const WORKER_IMAGE = "ghcr.io/bassintag/formatarr-worker";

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
  if (count > 0) return m.workerJobsRunning({ count });
  if (status === "online") return undefined;
  if (!lastSeenAt) return m.workerNeverSeen();
  return m.workerSeen({
    distance: formatDistanceToNow(lastSeenAt, { addSuffix: true }),
  });
}
