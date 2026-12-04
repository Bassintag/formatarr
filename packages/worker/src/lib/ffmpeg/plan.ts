import type {
  AudioCodec,
  MediaInfo,
  RuleValue,
  VideoCodec,
} from "@formatarr/contract";

type SourceTrack<T> = T & { index: number };

export type AudioTrack = SourceTrack<MediaInfo["audio"][number]> & {
  target?: AudioCodec;
};

export type SubtitleTrack = SourceTrack<MediaInfo["subtitles"][number]>;

export type VideoSettings = {
  codec?: VideoCodec;
  height?: number;
  maxBitrate?: number;
};

export type Plan = {
  container: string;
  video?: VideoSettings;
  audio: AudioTrack[];
  subtitles: SubtitleTrack[];
};

function indexed<T>(tracks: T[]): SourceTrack<T>[] {
  return tracks.map((track, index) => ({ ...track, index }));
}

export function createPlan(mediaInfo: MediaInfo): Plan {
  return {
    container: mediaInfo.container,
    audio: indexed(mediaInfo.audio),
    subtitles: indexed(mediaInfo.subtitles),
  };
}

export function applyRule(plan: Plan, rule: RuleValue): Plan {
  switch (rule.type) {
    case "container":
      return { ...plan, container: rule.value };
    case "videoCodec":
      return { ...plan, video: { ...plan.video, codec: rule.value } };
    case "maxResolution":
      return { ...plan, video: { ...plan.video, height: rule.value } };
    case "maxBitrate":
      return { ...plan, video: { ...plan.video, maxBitrate: rule.value } };
    case "audioCodec":
      return {
        ...plan,
        audio: plan.audio.map((track) =>
          track.codec === rule.value ? track : { ...track, target: rule.value },
        ),
      };
    case "subtitleLanguages":
      return {
        ...plan,
        subtitles: plan.subtitles.filter(
          ({ language }) => language === null || rule.value.includes(language),
        ),
      };
  }
}
