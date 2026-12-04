import { useSuspenseQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { Suspense } from "react";
import { Skeleton } from "@/components/Skeleton";
import { Status } from "@/components/Status";
import { formatNumber } from "@/lib/format";
import { q } from "@/orpc";
import { m } from "@/paraglide/messages.js";

export function SidebarWorkers({ onNavigate }: { onNavigate: () => void }) {
  return (
    <Suspense fallback={<SidebarWorkersSkeleton />}>
      <SidebarWorkersContent onNavigate={onNavigate} />
    </Suspense>
  );
}

function SidebarWorkersContent({ onNavigate }: { onNavigate: () => void }) {
  const workers = useSuspenseQuery(q.workers.list.queryOptions());
  const enabled = workers.data.filter((worker) => worker.enabled);
  const online = enabled.filter((worker) => worker.status === "online").length;

  return (
    <Link
      to="/settings"
      onClick={onNavigate}
      className="flex flex-col gap-1 rounded-md border border-line px-4 py-3 hover:border-control max-desktop:flex-row max-desktop:items-center max-desktop:gap-2 max-desktop:border-0 max-desktop:p-0"
    >
      <span className="text-data text-muted max-desktop:text-body">
        {m.workersTitle()}
      </span>
      <Status
        status={online > 0 ? "done" : "pending"}
        className="font-semibold"
      >
        {m.workersOnline({
          online: formatNumber(online),
          total: formatNumber(enabled.length),
        })}
      </Status>
    </Link>
  );
}

function SidebarWorkersSkeleton() {
  return (
    <Skeleton className="h-15 rounded-md max-desktop:h-5 max-desktop:w-32" />
  );
}
