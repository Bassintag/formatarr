import type { File } from "@formatarr/contract";
import prettyBytes from "pretty-bytes";
import type { ComponentProps, ReactNode } from "react";
import { Field, FieldLabel } from "@/components/Field";
import { Status } from "@/components/Status";
import { formatBitrate, formatMediaDuration } from "@/lib/format";
import { statusLabels } from "../-lib/file";
import { FileIgnoreSwitch } from "./FileIgnoreSwitch";

export function FileDetails({
  file,
  libraryName,
}: {
  file: File;
  libraryName: string;
}) {
  const { mediaInfo } = file;

  return (
    <>
      <Section title="File">
        <Status status={file.status}>{statusLabels[file.status]}</Status>
        <Facts>
          <Fact label="Library">{libraryName}</Fact>
          <Fact label="Path">{file.path}</Fact>
          <Fact label="Size">{prettyBytes(file.size)}</Fact>
        </Facts>
        <Field>
          <FieldLabel className="flex min-h-11 flex-row items-center gap-4">
            <FileIgnoreSwitch file={file} />
            <span className="flex flex-col">
              Ignore this file
              <span className="font-normal text-muted">
                Never queue a job for it
              </span>
            </span>
          </FieldLabel>
        </Field>
      </Section>
      {mediaInfo && (
        <>
          <Section title="Container">
            <Facts>
              <Fact label="Format">{mediaInfo.container.toUpperCase()}</Fact>
              <Fact label="Duration">
                {formatMediaDuration(mediaInfo.durationSeconds)}
              </Fact>
              <Fact label="Bitrate">{formatBitrate(mediaInfo.bitrate)}</Fact>
            </Facts>
          </Section>
          <Section title="Video">
            <Facts>
              <Fact label="Codec">{mediaInfo.video.codec.toUpperCase()}</Fact>
              <Fact label="Resolution">
                {mediaInfo.video.width} × {mediaInfo.video.height}
              </Fact>
              <Fact label="Bitrate">
                {formatBitrate(mediaInfo.video.bitrate)}
              </Fact>
            </Facts>
          </Section>
          {mediaInfo.audio.length > 0 && (
            <Section title="Audio">
              <Facts>
                {Array.from(mediaInfo.audio.entries(), ([position, track]) => (
                  <Fact key={position} label={track.language ?? "Unknown"}>
                    {track.codec.toUpperCase()} · {track.channels}{" "}
                    {track.channels === 1 ? "channel" : "channels"}
                  </Fact>
                ))}
              </Facts>
            </Section>
          )}
          {mediaInfo.subtitles.length > 0 && (
            <Section title="Subtitles">
              <Facts>
                {Array.from(
                  mediaInfo.subtitles.entries(),
                  ([position, track]) => (
                    <Fact key={position} label={track.language ?? "Unknown"}>
                      {track.codec.toUpperCase()}
                    </Fact>
                  ),
                )}
              </Facts>
            </Section>
          )}
        </>
      )}
    </>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-2">
      <h3 className="font-display text-heading">{title}</h3>
      {children}
    </section>
  );
}

function Facts(props: ComponentProps<"dl">) {
  return (
    <dl
      className="grid grid-cols-[120px_minmax(0,1fr)] gap-x-4 gap-y-2"
      {...props}
    />
  );
}

function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <>
      <dt className="text-muted">{label}</dt>
      <dd className="font-mono text-data wrap-anywhere">{children}</dd>
    </>
  );
}
