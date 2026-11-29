import type { File, FileStatus } from "@formatarr/contract";
import { q } from "@/orpc";

export const statusLabels: Record<FileStatus, string> = {
  pending: "Pending",
  queued: "Queued",
  processing: "Processing",
  done: "Done",
  failed: "Failed",
};

export const libraryListOptions = q.libraries.list.queryOptions({
  input: { pageSize: 200 },
  select: (data) => data.items,
});

export function getFileName(file: File) {
  return file.path.slice(file.path.lastIndexOf("/") + 1);
}
