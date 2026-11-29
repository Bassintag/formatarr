import type { Library } from "@formatarr/contract";
import { Card, CardBody, CardHeader, CardTitle } from "@/components/Card";
import { Distribution, DistributionSegment } from "@/components/Distribution";
import { Status } from "@/components/Status";
import { formatNumber } from "@/lib/format";
import { getLibraryTotal } from "../-lib/library";
import { LibraryDeleteButton } from "./LibraryDeleteButton";
import { LibraryScanButton } from "./LibraryScanButton";
import { LibraryUpdateButton } from "./LibraryUpdateButton";

export function LibraryCard({ library }: { library: Library }) {
  const total = getLibraryTotal(library);
  let label: string;
  if (library.scanCron) {
    label = `Scans on ${library.scanCron}`;
  } else {
    label = "Manual scan";
  }
  if (library.watch) {
    label += " - Watching folder";
  }

  return (
    <Card>
      <CardHeader className="flex flex-col gap-2 desktop:flex-row">
        <div className="grow">
          <CardTitle>{library.name}</CardTitle>
          <p className="font-mono text-data text-muted">{library.path}</p>
        </div>
        <div className="flex flex-row gap-2">
          <LibraryScanButton library={library}>Scan</LibraryScanButton>
          <LibraryUpdateButton library={library}>Edit</LibraryUpdateButton>
          <LibraryDeleteButton library={library}>Delete</LibraryDeleteButton>
        </div>
      </CardHeader>
      <CardBody className="flex flex-col gap-4">
        <div className="flex flex-row items-center justify-between gap-4 text-body text-muted">
          <p>{label}</p>
          <p className="font-mono">{formatNumber(total)} files</p>
        </div>
        <Distribution aria-label="File statuses">
          <DistributionSegment
            status="pending"
            value={library.fileCounts.pending}
          />
          <DistributionSegment
            status="queued"
            value={library.fileCounts.queued}
          />
          <DistributionSegment
            status="processing"
            value={library.fileCounts.processing}
          />
          <DistributionSegment status="done" value={library.fileCounts.done} />
          <DistributionSegment
            status="failed"
            value={library.fileCounts.failed}
          />
        </Distribution>
        <div className="flex flex-row flex-wrap gap-4">
          <Status status="pending">
            Pending {formatNumber(library.fileCounts.pending)}
          </Status>
          <Status status="queued">
            Queued {formatNumber(library.fileCounts.queued)}
          </Status>
          <Status status="processing">
            Processing {formatNumber(library.fileCounts.processing)}
          </Status>
          <Status status="done">
            Done {formatNumber(library.fileCounts.done)}
          </Status>
          <Status status="failed">
            Failed {formatNumber(library.fileCounts.failed)}
          </Status>
        </div>
      </CardBody>
    </Card>
  );
}
