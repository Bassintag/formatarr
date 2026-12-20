import { describe, expect, mock, test } from "bun:test";
import { countBytes, createProgressTracker } from "@/lib/progress";

describe("createProgressTracker", () => {
  test.each([
    ["downloading", 50, 5, "Downloading 50%"],
    ["transcoding", 50, 50, "Transcoding 50%"],
    ["uploading", 50, 95, "Uploading 50%"],
  ] as const)("weights %s at %i%% as %i%%", (phase, percent, current, text) => {
    const tracker = createProgressTracker();

    tracker.report(phase, percent);

    expect(tracker.current()).toBe(current);
    expect(tracker.describe()).toBe(text);
  });
});

describe("countBytes", () => {
  test("passes the data through and reports the percentage read", async () => {
    const onPercent = mock();
    const source = new ReadableStream<Uint8Array>({
      start(controller) {
        controller.enqueue(new Uint8Array(1));
        controller.enqueue(new Uint8Array(3));
        controller.close();
      },
    });

    const bytes = await new Response(
      source.pipeThrough(countBytes(4, onPercent)),
    ).bytes();

    expect(bytes.byteLength).toBe(4);
    expect(onPercent.mock.calls).toEqual([[25], [100]]);
  });

  test("never reports more than 100% when the stream outgrows the total", async () => {
    const onPercent = mock();
    const source = new ReadableStream<Uint8Array>({
      start(controller) {
        controller.enqueue(new Uint8Array(4));
        controller.enqueue(new Uint8Array(2));
        controller.close();
      },
    });

    await new Response(source.pipeThrough(countBytes(4, onPercent))).bytes();

    expect(onPercent.mock.calls).toEqual([[100], [100]]);
  });
});

describe("countBytes with an initial offset", () => {
  test("counts the bytes already read", async () => {
    const onPercent = mock();
    const source = new Blob([new Uint8Array(2)]).stream();

    await new Response(source.pipeThrough(countBytes(4, onPercent, 2))).bytes();

    expect(onPercent).toHaveBeenCalledWith(100);
  });
});
