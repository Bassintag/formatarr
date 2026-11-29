import type { RuleType } from "@formatarr/contract";

export const ruleNames: Record<RuleType, string> = {
  container: "Container",
  videoCodec: "Video codec",
  maxResolution: "Max resolution",
  maxBitrate: "Max bitrate",
  audioCodec: "Audio codec",
  subtitleLanguages: "Subtitle languages",
};

export function formatCodec(codec: string) {
  return codec === "opus" ? "Opus" : codec.toUpperCase();
}
