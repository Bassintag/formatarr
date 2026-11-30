import type { FileStatus } from "@formatarr/contract";
import { m } from "@/paraglide/messages.js";

export const statusLabels: Record<FileStatus, string> = {
  pending: m.statusPending(),
  queued: m.statusQueued(),
  processing: m.statusProcessing(),
  done: m.statusDone(),
  failed: m.statusFailed(),
};
