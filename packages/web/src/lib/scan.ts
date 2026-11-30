import type { LibraryId, ScanStatus } from "@formatarr/contract";

const scans = new Map<LibraryId, PromiseWithResolvers<void>>();

export function waitForScan(id: LibraryId) {
  const scan = scans.get(id) ?? Promise.withResolvers<void>();
  scans.set(id, scan);
  return scan.promise;
}

export function settleScan({
  id,
  status,
}: {
  id: LibraryId;
  status: ScanStatus;
}) {
  const scan = scans.get(id);
  scans.delete(id);
  if (status === "succeeded") {
    scan?.resolve();
  } else {
    scan?.reject(new Error("Scan failed"));
  }
}
