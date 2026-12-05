import { useSuspenseQuery } from "@tanstack/react-query";
import { Suspense } from "react";
import { Skeleton } from "@/components/Skeleton";
import { q } from "@/orpc";

export function SidebarVersion() {
  return (
    <Suspense fallback={<SidebarVersionSkeleton />}>
      <SidebarVersionContent />
    </Suspense>
  );
}

function SidebarVersionContent() {
  const health = useSuspenseQuery(q.health.check.queryOptions());

  return (
    <span className="text-center text-data text-muted max-desktop:hidden">
      v{health.data.version}
    </span>
  );
}

function SidebarVersionSkeleton() {
  return <Skeleton className="mx-auto h-4 w-12 max-desktop:hidden" />;
}
