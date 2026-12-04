import {
  type FileStatus,
  type JobId,
  type JobStatus,
  JobStatusSchema,
  type MediaInfo,
  type RuleValue,
} from "@formatarr/contract";
import { uniq } from "es-toolkit";
import { create } from "zustand";
import { formatBitrate } from "@/lib/format";
import { formatCodec } from "@/lib/rule";
import { m } from "@/paraglide/messages.js";

export const jobStatuses: Record<
  JobStatus,
  { label: string; color: FileStatus }
> = {
  queued: { label: m.statusQueued(), color: "queued" },
  running: { label: m.statusRunning(), color: "processing" },
  succeeded: { label: m.statusSucceeded(), color: "done" },
  failed: { label: m.statusFailed(), color: "failed" },
  cancelled: { label: m.statusCancelled(), color: "pending" },
};

export const QueueStatusSchema = JobStatusSchema.exclude(["running"]);

export const useSelectedJob = create<{ id?: JobId }>(() => ({}));

export const JOB_PANEL_ID = "job-panel";

function formatLanguages(languages: string[]) {
  return languages.join(", ") || m.commonNone();
}

export function getRuleTarget(rule: RuleValue) {
  switch (rule.type) {
    case "container":
    case "videoCodec":
    case "audioCodec":
      return formatCodec(rule.value);
    case "maxResolution":
      return `${rule.value}p`;
    case "maxBitrate":
      return formatBitrate(rule.value);
    case "subtitleLanguages":
      return formatLanguages(rule.value);
  }
}

export function getRuleSource(rule: RuleValue, mediaInfo: MediaInfo) {
  switch (rule.type) {
    case "container":
      return formatCodec(mediaInfo.container);
    case "videoCodec":
      return formatCodec(mediaInfo.video.codec);
    case "audioCodec":
      return uniq(mediaInfo.audio.map((track) => track.codec))
        .filter((codec) => codec !== rule.value)
        .map(formatCodec)
        .join(", ");
    case "maxResolution":
      return `${mediaInfo.video.height}p`;
    case "maxBitrate":
      return formatBitrate(mediaInfo.video.bitrate);
    case "subtitleLanguages":
      return formatLanguages(
        uniq(mediaInfo.subtitles.flatMap((track) => track.language ?? [])),
      );
  }
}
