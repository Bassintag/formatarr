export type Phase = "downloading" | "transcoding" | "uploading";

const PHASES: Record<Phase, { label: string; offset: number; span: number }> = {
  downloading: { label: "Downloading", offset: 0, span: 10 },
  transcoding: { label: "Transcoding", offset: 10, span: 80 },
  uploading: { label: "Uploading", offset: 90, span: 10 },
};

export function createProgressTracker() {
  let phase: Phase = "downloading";
  let percent = 0;
  return {
    report(next: Phase, value: number) {
      phase = next;
      percent = value;
    },
    current() {
      const { offset, span } = PHASES[phase];
      return offset + (percent * span) / 100;
    },
    describe: () => `${PHASES[phase].label} ${percent}%`,
  };
}

export type ProgressTracker = ReturnType<typeof createProgressTracker>;

export function countBytes(
  total: number,
  onPercent: (percent: number) => void,
  initial = 0,
) {
  let read = initial;
  return new TransformStream<Uint8Array, Uint8Array>({
    transform(chunk, controller) {
      read += chunk.byteLength;
      onPercent(Math.min(100, Math.floor((read * 100) / total)));
      controller.enqueue(chunk);
    },
  });
}
