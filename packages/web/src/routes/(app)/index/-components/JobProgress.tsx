import { Progress, ProgressTrack, ProgressValue } from "@/components/Progress";

export function JobProgress({ value }: { value: number }) {
  return (
    <Progress value={Math.round(value)} aria-label="Job progress">
      <ProgressTrack />
      <ProgressValue />
    </Progress>
  );
}
