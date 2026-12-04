import type { AppEvent, Page } from "@formatarr/contract";
import { consumeEventIterator } from "@orpc/client";
import type { dataTagSymbol, QueryKey } from "@tanstack/react-query";
import { throttle } from "es-toolkit";
import { produce } from "immer";
import { useEffect } from "react";
import { queryClient } from "@/lib/query";
import { settleScan } from "@/lib/scan";
import { client, q } from "@/orpc";

type EventOf<T extends AppEvent["type"]> = Extract<AppEvent, { type: T }>;

function patch<T extends { id: unknown }>({
  id,
  queries,
  updater,
}: {
  id: T["id"];
  queries: {
    get?: QueryKey & { [dataTagSymbol]: T };
    list?: QueryKey & { [dataTagSymbol]: T[] };
    pages?: QueryKey;
  };
  updater: (item: T) => void;
}) {
  if (queries.get) {
    queryClient.setQueryData(
      queries.get,
      produce((item: T | undefined) => {
        if (item == null) return;
        updater(item);
      }),
    );
  }
  if (queries.list) {
    queryClient.setQueryData(
      queries.list,
      produce((items: T[] | undefined) => {
        const item = items?.find((item) => item.id === id);
        if (item) updater(item);
      }),
    );
  }
  if (queries.pages) {
    queryClient.setQueriesData(
      { queryKey: queries.pages },
      produce((page: Page<T> | undefined) => {
        const item = page?.items.find((item) => item.id === id);
        if (item) updater(item);
      }),
    );
  }
}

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
  patch({
    id,
    queries: {
      get: q.jobs.get.queryKey({ input: { id } }),
      pages: q.jobs.list.key({ type: "query" }),
    },
    updater(item) {
      item.progress = progress;
    },
  });
}

function onWorkerConnected({ id }: EventOf<"worker.connected">) {
  const now = new Date();
  patch({
    id,
    queries: {
      get: q.workers.get.queryKey({ input: { id } }),
      list: q.workers.list.queryKey(),
    },
    updater(item) {
      item.lastSeenAt = now;
      item.status = "online";
    },
  });
}

function onWorkerDisconnected({ id }: EventOf<"worker.disconnected">) {
  const now = new Date();
  patch({
    id,
    queries: {
      get: q.workers.get.queryKey({ input: { id } }),
      list: q.workers.list.queryKey(),
    },
    updater(item) {
      item.lastSeenAt = now;
      item.status = "offline";
      item.runningJobs = [];
    },
  });
}

function onEvent(e: AppEvent) {
  switch (e.type) {
    case "job.progress":
      return onJobProgress(e);
    case "job.status":
      return refresh();
    case "worker.connected":
      return onWorkerConnected(e);
    case "worker.disconnected":
      return onWorkerDisconnected(e);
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
