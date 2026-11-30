import type { File } from "@formatarr/contract";
import { cva } from "class-variance-authority";
import { Format, FormatValue } from "@/components/Format";
import { Status } from "@/components/Status";
import { getFileName } from "@/lib/file";
import { formatBytes } from "@/lib/format";
import { m } from "@/paraglide/messages.js";
import { statusLabels } from "../-lib/file";
import { FileDetailsButton } from "./FileDetailsButton";
import { FileIgnoreSwitch } from "./FileIgnoreSwitch";

export const fileRowVariants = cva(
  "grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 border-b border-line p-4 last:border-b-0 desktop:grid-cols-[minmax(0,2fr)_minmax(0,2fr)_90px_120px_64px] desktop:gap-4 desktop:py-2",
);

export function FileRow({
  file,
  libraryName,
}: {
  file: File;
  libraryName: string;
}) {
  const { mediaInfo } = file;

  return (
    <li className={fileRowVariants()}>
      <div className="col-span-2 min-w-0 desktop:col-auto">
        <FileDetailsButton file={file} libraryName={libraryName} />
        <p className="text-muted">{libraryName}</p>
      </div>
      <div className="col-span-2 flex flex-row flex-wrap gap-2 desktop:col-auto">
        {mediaInfo &&
          [
            mediaInfo.container.toUpperCase(),
            mediaInfo.video.codec.toUpperCase(),
            `${mediaInfo.video.height}p`,
          ].map((value) => (
            <Format key={value}>
              <FormatValue>{value}</FormatValue>
            </Format>
          ))}
      </div>
      <span className="col-start-1 font-mono text-data desktop:col-auto">
        {formatBytes(file.size)}
      </span>
      <div className="col-start-1 desktop:col-auto">
        <Status status={file.status}>{statusLabels[file.status]}</Status>
        {file.ignored && <p className="text-muted">{m.filesIgnored()}</p>}
      </div>
      <div className="col-start-2 row-span-2 row-start-3 flex h-11 items-center desktop:col-auto desktop:row-auto">
        <FileIgnoreSwitch
          file={file}
          aria-label={m.filesIgnoreNamed({ name: getFileName(file) })}
        />
      </div>
    </li>
  );
}
