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
import {
  dispatchRule,
  formatChannels,
  formatCodec,
  formatLanguages,
  type RuleHandlers,
} from "@/lib/rule";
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

const ruleSources: RuleHandlers<[MediaInfo], string> = {
  container: (_, mediaInfo) => formatCodec(mediaInfo.container),
  videoCodec: (_, mediaInfo) => formatCodec(mediaInfo.video.codec),
  audioCodec: (value, mediaInfo) =>
    uniq(mediaInfo.audio.map((track) => track.codec))
      .filter((codec) => codec !== value)
      .map(formatCodec)
      .join(", "),
  audioChannels: (value, mediaInfo) =>
    uniq(mediaInfo.audio.map((track) => track.channels))
      .filter((channels) => channels > value)
      .map(formatChannels)
      .join(", "),
  maxResolution: (_, mediaInfo) => `${mediaInfo.video.height}p`,
  maxBitrate: (_, mediaInfo) => formatBitrate(mediaInfo.video.bitrate),
  subtitleLanguages: (_, mediaInfo) =>
    formatLanguages(
      uniq(mediaInfo.subtitles.flatMap((track) => track.language ?? [])),
    ),
};

export function getRuleSource(rule: RuleValue, mediaInfo: MediaInfo) {
  return dispatchRule(ruleSources, rule, mediaInfo);
}
