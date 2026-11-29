import type { FileStatus } from "@formatarr/contract";

export const statusLabels: Record<FileStatus, string> = {
  pending: "Pending",
  queued: "Queued",
  processing: "Processing",
  done: "Done",
  failed: "Failed",
};
