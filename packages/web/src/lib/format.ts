import { formatDuration, intervalToDuration } from "date-fns";
import prettyBytes from "pretty-bytes";
import { m } from "@/paraglide/messages.js";
import { getLocale } from "@/paraglide/runtime.js";

const numberFormat = new Intl.NumberFormat(getLocale());

const bitrateFormat = new Intl.NumberFormat(getLocale(), {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});

export function formatNumber(v: number) {
  return numberFormat.format(v);
}

export function formatBytes(bytes: number) {
  return prettyBytes(bytes, { locale: getLocale() });
}

export function formatBitrate(bitsPerSecond: number) {
  return m.formatBitrate({
    value: bitrateFormat.format(bitsPerSecond / 1_000_000),
  });
}

const durationUnits = {
  xDays: m.durationDays,
  xHours: m.durationHours,
  xMinutes: m.durationMinutes,
  xSeconds: m.durationSeconds,
};

export function formatMediaDuration(seconds: number) {
  return formatDuration(intervalToDuration({ start: 0, end: seconds * 1000 }), {
    format: seconds < 60 ? ["seconds"] : ["days", "hours", "minutes"],
    locale: {
      formatDistance: (token, count) =>
        durationUnits[token as keyof typeof durationUnits]({ count }),
    },
  });
}
