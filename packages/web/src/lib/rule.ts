import type { RuleType, RuleValue } from "@formatarr/contract";
import { formatBitrate } from "@/lib/format";
import { m } from "@/paraglide/messages.js";

export const ruleNames: Record<RuleType, string> = {
  container: m.ruleContainer(),
  videoCodec: m.ruleVideoCodec(),
  maxResolution: m.ruleMaxResolution(),
  maxBitrate: m.ruleMaxBitrate(),
  audioCodec: m.ruleAudioCodec(),
  audioChannels: m.ruleAudioChannels(),
  subtitleLanguages: m.ruleSubtitleLanguages(),
};

export function formatCodec(codec: string) {
  return codec === "opus" ? "Opus" : codec.toUpperCase();
}

const CHANNEL_LAYOUTS: Record<number, string> = {
  1: "Mono",
  2: "Stereo",
  6: "5.1",
  8: "7.1",
};

export function formatChannels(channels: number) {
  return CHANNEL_LAYOUTS[channels] ?? `${channels}ch`;
}

export function formatLanguages(languages: string[]) {
  return languages.join(", ") || m.commonNone();
}

export type RuleHandlers<A extends unknown[], R> = {
  [T in RuleType]: (
    value: Extract<RuleValue, { type: T }>["value"],
    ...args: A
  ) => R;
};

export function dispatchRule<A extends unknown[], R>(
  handlers: RuleHandlers<A, R>,
  rule: RuleValue,
  ...args: A
): R {
  const handler = handlers[rule.type] as (value: unknown, ...args: A) => R;
  return handler(rule.value, ...args);
}

const ruleTargets: RuleHandlers<[], string> = {
  container: formatCodec,
  videoCodec: formatCodec,
  audioCodec: formatCodec,
  audioChannels: formatChannels,
  maxResolution: (value) => `${value}p`,
  maxBitrate: formatBitrate,
  subtitleLanguages: formatLanguages,
};

export function getRuleTarget(rule: RuleValue) {
  return dispatchRule(ruleTargets, rule);
}

const ruleLabels: Record<RuleType, (params: { value: string }) => string> = {
  container: m.libraryRuleContainer,
  videoCodec: m.libraryRuleVideoCodec,
  audioCodec: m.libraryRuleAudioCodec,
  audioChannels: m.libraryRuleAudioChannels,
  maxResolution: m.libraryRuleMaxResolution,
  maxBitrate: m.libraryRuleMaxBitrate,
  subtitleLanguages: m.libraryRuleSubtitleLanguages,
};

export function formatRule(rule: RuleValue) {
  return ruleLabels[rule.type]({ value: getRuleTarget(rule) });
}
