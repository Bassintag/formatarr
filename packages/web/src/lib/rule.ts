import type { RuleType, RuleValue } from "@formatarr/contract";
import { formatBitrate } from "@/lib/format";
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

export function formatLanguages(languages: string[]) {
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

export function formatRule(rule: RuleValue) {
  const value = getRuleTarget(rule);
  switch (rule.type) {
    case "container":
      return m.libraryRuleContainer({ value });
    case "videoCodec":
      return m.libraryRuleVideoCodec({ value });
    case "audioCodec":
      return m.libraryRuleAudioCodec({ value });
    case "maxResolution":
      return m.libraryRuleMaxResolution({ value });
    case "maxBitrate":
      return m.libraryRuleMaxBitrate({ value });
    case "subtitleLanguages":
      return m.libraryRuleSubtitleLanguages({ value });
  }
}
