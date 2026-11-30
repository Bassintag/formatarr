import { Progress, ProgressTrack, ProgressValue } from "@/components/Progress";
import { m } from "@/paraglide/messages.js";
import { getLocale } from "@/paraglide/runtime.js";

export function JobProgress({ value }: { value: number }) {
  return (
    <Progress
      value={Math.round(value)}
      locale={getLocale()}
      aria-label={m.jobProgressLabel()}
    >
      <ProgressTrack />
      <ProgressValue />
    </Progress>
  );
}
