import type { Library } from "@formatarr/contract";
import { Card, CardBody, CardHeader, CardTitle } from "@/components/Card";
import { Distribution, DistributionSegment } from "@/components/Distribution";
import { Format, FormatValue } from "@/components/Format";
import { Status } from "@/components/Status";
import { formatNumber } from "@/lib/format";
import { formatRule } from "@/lib/rule";
import { m } from "@/paraglide/messages.js";
import { getLibraryTotal } from "../-lib/library";
import { LibraryDeleteButton } from "./LibraryDeleteButton";
import { LibraryScanButton } from "./LibraryScanButton";
import { LibraryUpdateButton } from "./LibraryUpdateButton";

export function LibraryCard({ library }: { library: Library }) {
  const total = getLibraryTotal(library);
  const rules = library.rules.filter((rule) => rule.enabled);
  let label: string;
  if (library.scanCron) {
    label = m.libraryScansOn({ cron: library.scanCron });
  } else {
    label = m.libraryManualScan();
  }
  if (library.watch) {
    label += ` - ${m.libraryWatching()}`;
  }

  return (
    <Card>
      <CardHeader className="flex flex-col gap-2 desktop:flex-row">
        <div className="min-w-0 grow">
          <CardTitle>{library.name}</CardTitle>
          <p className="font-mono text-data wrap-anywhere text-muted">
            {library.path}
          </p>
        </div>
        <div className="flex flex-row gap-2">
          <LibraryScanButton library={library}>
            {m.libraryScan()}
          </LibraryScanButton>
          <LibraryUpdateButton library={library}>
            {m.commonEdit()}
          </LibraryUpdateButton>
          <LibraryDeleteButton library={library}>
            {m.commonDelete()}
          </LibraryDeleteButton>
        </div>
      </CardHeader>
      <CardBody className="flex flex-col gap-4">
        <div className="flex flex-row items-center justify-between gap-4 text-body text-muted">
          <p>{label}</p>
          <p className="shrink-0 font-mono">
            {m.commonFilesCount({ count: total })}
          </p>
        </div>
        {rules.length > 0 && (
          <ul
            aria-label={m.rulesTitle()}
            className="flex flex-row flex-wrap gap-2"
          >
            {rules.map((rule) => (
              <li key={rule.id}>
                <Format>
                  <FormatValue>{formatRule(rule)}</FormatValue>
                </Format>
              </li>
            ))}
          </ul>
        )}
        <Distribution aria-label={m.libraryFileStatuses()}>
          <DistributionSegment status="done" value={library.fileCounts.done} />
          <DistributionSegment
            status="processing"
            value={library.fileCounts.processing}
          />
          <DistributionSegment
            status="queued"
            value={library.fileCounts.queued}
          />
          <DistributionSegment
            status="pending"
            value={library.fileCounts.pending}
          />
          <DistributionSegment
            status="failed"
            value={library.fileCounts.failed}
          />
        </Distribution>
        <div className="flex flex-row flex-wrap gap-4">
          <Status status="done">
            {m.statusDone()} {formatNumber(library.fileCounts.done)}
          </Status>
          <Status status="processing">
            {m.statusProcessing()} {formatNumber(library.fileCounts.processing)}
          </Status>
          <Status status="queued">
            {m.statusQueued()} {formatNumber(library.fileCounts.queued)}
          </Status>
          <Status status="pending">
            {m.statusPending()} {formatNumber(library.fileCounts.pending)}
          </Status>
          <Status status="failed">
            {m.statusFailed()} {formatNumber(library.fileCounts.failed)}
          </Status>
        </div>
      </CardBody>
    </Card>
  );
}
