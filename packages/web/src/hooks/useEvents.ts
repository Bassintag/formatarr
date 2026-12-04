import type { AppEvent, Job, JobDetails, Page } from "@formatarr/contract";
import { consumeEventIterator } from "@orpc/client";
import { throttle } from "es-toolkit";
import { produce } from "immer";
import { useEffect } from "react";
import { queryClient } from "@/lib/query";
import { settleScan } from "@/lib/scan";
import { client, q } from "@/orpc";

type EventOf<T extends AppEvent["type"]> = Extract<AppEvent, { type: T }>;

const refresh = throttle(() => {
  for (const queryKey of [
    q.jobs.key(),
    q.queue.key(),
    q.files.key(),
    q.libraries.key(),
    q.workers.key(),
  ]) {
    queryClient.invalidateQueries({ queryKey });
  }
}, 1000);

function onJobProgress({ id, progress }: EventOf<"job.progress">) {
  queryClient.setQueryData(
    q.jobs.get.queryKey({ input: { id } }),
    produce((job: JobDetails | undefined) => {
      if (job) job.progress = progress;
    }),
  );
  queryClient.setQueriesData(
    { queryKey: q.jobs.list.key({ type: "query" }) },
    produce((page: Page<Job> | undefined) => {
      const job = page?.items.find((item) => item.id === id);
      if (job) job.progress = progress;
    }),
  );
}

function onEvent(e: AppEvent) {
  switch (e.type) {
    case "job.progress":
      return onJobProgress(e);
    case "job.status":
      return refresh();
    case "worker.connected":
    case "worker.disconnected":
      return refresh();
    case "scan.status":
      settleScan(e);
      return refresh();
  }
}

export function useEvents() {
  useEffect(() => {
    const controller = new AbortController();
    consumeEventIterator(
      client.events.stream(undefined, {
        signal: controller.signal,
        context: { retry: Infinity },
      }),
      { onEvent },
    );

    return () => controller.abort();
  }, []);
}
