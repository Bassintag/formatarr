import type { RuleType } from "@formatarr/contract";
import { m } from "@/paraglide/messages.js";

export const ruleNames: Record<RuleType, string> = {
  container: m.ruleContainer(),
  videoCodec: m.ruleVideoCodec(),
  maxResolution: m.ruleMaxResolution(),
  maxBitrate: m.ruleMaxBitrate(),
  audioCodec: m.ruleAudioCodec(),
  subtitleLanguages: m.ruleSubtitleLanguages(),
};

export function formatCodec(codec: string) {
  return codec === "opus" ? "Opus" : codec.toUpperCase();
}
