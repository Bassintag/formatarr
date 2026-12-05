import { describe, expect, test } from "bun:test";
import type { MediaInfo, RuleValue } from "@formatarr/contract";
import { applyRule, createPlan } from "@/lib/ffmpeg/plan";

const mediaInfo: MediaInfo = {
  container: "mkv",
  durationSeconds: 100,
  bitrate: 5000,
  video: { codec: "h264", width: 1920, height: 1080, bitrate: 4500 },
  audio: [
    { codec: "aac", language: "eng", channels: 2 },
    { codec: "ac3", language: "fre", channels: 6 },
  ],
  subtitles: [
    { codec: "subrip", language: "eng" },
    { codec: "subrip", language: "fre" },
    { codec: "ass", language: null },
  ],
};

const plan = createPlan(mediaInfo);

describe("plan", () => {
  test("the initial plan copies everything", () => {
    expect(plan).toMatchObject({
      container: "mkv",
      audio: [{ index: 0 }, { index: 1 }],
      subtitles: [{ index: 0 }, { index: 1 }, { index: 2 }],
    });
    expect(plan.video).toBeUndefined();
  });

  test("container", () => {
    expect(applyRule(plan, { type: "container", value: "mp4" }).container).toBe(
      "mp4",
    );
  });

  test("videoCodec", () => {
    expect(
      applyRule(plan, { type: "videoCodec", value: "hevc" }).video,
    ).toEqual({
      codec: "hevc",
    });
  });

  test("maxResolution", () => {
    expect(
      applyRule(plan, { type: "maxResolution", value: 720 }).video,
    ).toEqual({ height: 720 });
  });

  test("maxBitrate", () => {
    expect(applyRule(plan, { type: "maxBitrate", value: 3000 }).video).toEqual({
      maxBitrate: 3000,
    });
  });

  test("video rules merge their settings", () => {
    const rules: RuleValue[] = [
      { type: "videoCodec", value: "av1" },
      { type: "maxResolution", value: 720 },
      { type: "maxBitrate", value: 3000 },
    ];
    const merged = rules.reduce(applyRule, plan);
    expect(merged.video).toEqual({
      codec: "av1",
      height: 720,
      maxBitrate: 3000,
    });
  });

  test("audioCodec targets only the tracks with another codec", () => {
    const { audio } = applyRule(plan, { type: "audioCodec", value: "aac" });

    expect(audio.map((track) => track.target)).toEqual([undefined, "aac"]);
  });

  test("audioChannels targets only the tracks with more channels", () => {
    const { audio } = applyRule(plan, { type: "audioChannels", value: 2 });

    expect(audio.map((track) => track.targetChannels)).toEqual([undefined, 2]);
  });

  test("subtitleLanguages keeps the allowed and untagged tracks", () => {
    const { subtitles } = applyRule(plan, {
      type: "subtitleLanguages",
      value: ["fre"],
    });

    expect(subtitles.map((track) => track.index)).toEqual([1, 2]);
  });

  test("rules leave the given plan untouched", () => {
    applyRule(plan, { type: "videoCodec", value: "hevc" });
    applyRule(plan, { type: "audioCodec", value: "opus" });
    applyRule(plan, { type: "audioChannels", value: 1 });
    applyRule(plan, { type: "subtitleLanguages", value: [] });

    expect(plan).toEqual(createPlan(mediaInfo));
  });
});
