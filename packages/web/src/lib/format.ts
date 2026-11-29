import { formatDuration, intervalToDuration } from "date-fns";

const numberFormat = new Intl.NumberFormat();

export function formatNumber(v: number) {
  return numberFormat.format(v);
}

export function formatBitrate(bitsPerSecond: number) {
  return `${(bitsPerSecond / 1_000_000).toFixed(1)} Mbps`;
}

const durationUnits: Record<string, string> = {
  xDays: "d",
  xHours: "h",
  xMinutes: "min",
  xSeconds: "s",
};

export function formatMediaDuration(seconds: number) {
  return formatDuration(intervalToDuration({ start: 0, end: seconds * 1000 }), {
    format: seconds < 60 ? ["seconds"] : ["days", "hours", "minutes"],
    locale: {
      formatDistance: (token, count) => `${count} ${durationUnits[token]}`,
    },
  });
}
