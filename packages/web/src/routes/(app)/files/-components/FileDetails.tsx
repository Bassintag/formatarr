import type { File } from "@formatarr/contract";
import { Fact, Facts, Section } from "@/components/Facts";
import { Field, FieldLabel } from "@/components/Field";
import { Status } from "@/components/Status";
import { formatBitrate, formatBytes, formatMediaDuration } from "@/lib/format";
import { m } from "@/paraglide/messages.js";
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
      <Section title={m.fileTitle()}>
        <Status status={file.status}>{statusLabels[file.status]}</Status>
        <Facts>
          <Fact label={m.commonLibrary()}>{libraryName}</Fact>
          <Fact label={m.filePath()}>{file.path}</Fact>
          <Fact label={m.commonSize()}>{formatBytes(file.size)}</Fact>
        </Facts>
        <Field>
          <FieldLabel className="flex min-h-11 flex-row items-center gap-4">
            <FileIgnoreSwitch file={file} />
            <span className="flex flex-col">
              {m.fileIgnore()}
              <span className="font-normal text-muted">
                {m.fileIgnoreHint()}
              </span>
            </span>
          </FieldLabel>
        </Field>
      </Section>
      {mediaInfo && (
        <>
          <Section title={m.fileContainer()}>
            <Facts>
              <Fact label={m.fileFormat()}>
                {mediaInfo.container.toUpperCase()}
              </Fact>
              <Fact label={m.fileDuration()}>
                {formatMediaDuration(mediaInfo.durationSeconds)}
              </Fact>
              <Fact label={m.fileBitrate()}>
                {formatBitrate(mediaInfo.bitrate)}
              </Fact>
            </Facts>
          </Section>
          <Section title={m.fileVideo()}>
            <Facts>
              <Fact label={m.fileCodec()}>
                {mediaInfo.video.codec.toUpperCase()}
              </Fact>
              <Fact label={m.fileResolution()}>
                {mediaInfo.video.width} × {mediaInfo.video.height}
              </Fact>
              <Fact label={m.fileBitrate()}>
                {formatBitrate(mediaInfo.video.bitrate)}
              </Fact>
            </Facts>
          </Section>
          {mediaInfo.audio.length > 0 && (
            <Section title={m.fileAudio()}>
              <Facts>
                {Array.from(mediaInfo.audio.entries(), ([position, track]) => (
                  <Fact
                    key={position}
                    label={track.language ?? m.fileLanguageUnknown()}
                  >
                    {track.codec.toUpperCase()} ·{" "}
                    {m.fileChannels({ count: track.channels })}
                  </Fact>
                ))}
              </Facts>
            </Section>
          )}
          {mediaInfo.subtitles.length > 0 && (
            <Section title={m.fileSubtitles()}>
              <Facts>
                {Array.from(
                  mediaInfo.subtitles.entries(),
                  ([position, track]) => (
                    <Fact
                      key={position}
                      label={track.language ?? m.fileLanguageUnknown()}
                    >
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
