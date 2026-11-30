import type { Worker } from "@formatarr/contract";
import { Status } from "@/components/Status";
import { m } from "@/paraglide/messages.js";
import { getWorkerActivity } from "../-lib/worker";
import { WorkerDeleteButton } from "./WorkerDeleteButton";
import { WorkerEnabledSwitch } from "./WorkerEnabledSwitch";
import { WorkerRenameButton } from "./WorkerRenameButton";
import { WorkerTokenButton } from "./WorkerTokenButton";

export function WorkerRow({ worker }: { worker: Worker }) {
  const online = worker.status === "online";
  const activity = getWorkerActivity(worker);

  return (
    <div className="flex flex-row flex-wrap items-center gap-4 p-4">
      <div className="min-w-0 grow basis-50">
        <p className="font-semibold wrap-anywhere">{worker.name}</p>
        <div className="flex flex-row flex-wrap items-center gap-2">
          <Status status={online ? "done" : "pending"}>
            {online ? m.statusOnline() : m.statusOffline()}
          </Status>
          {activity && <span className="text-muted">· {activity}</span>}
        </div>
      </div>
      <WorkerEnabledSwitch worker={worker} />
      <div className="flex flex-row flex-wrap gap-2">
        <WorkerRenameButton worker={worker}>
          {m.workerRename()}
        </WorkerRenameButton>
        <WorkerTokenButton worker={worker}>
          {m.workerNewToken()}
        </WorkerTokenButton>
        <WorkerDeleteButton worker={worker}>
          {m.commonDelete()}
        </WorkerDeleteButton>
      </div>
    </div>
  );
}
