import {
  afterEach,
  beforeEach,
  describe,
  expect,
  jest,
  mock,
  test,
} from "bun:test";
import { mkdir, mkdtemp, readdir, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";
import { setImmediate as tick } from "node:timers/promises";
import type { ApiClient, JobResult, Rule, Task } from "@formatarr/contract";
import type { TranscodeInput } from "@/lib/ffmpeg/command";
import type { TranscodeOptions } from "@/lib/ffmpeg/run";
import { cleanWorkDir, processTask, type TaskOptions } from "@/lib/transfer";

let workDir: string;

beforeEach(async () => {
  workDir = await mkdtemp(join(tmpdir(), "formatarr-worker-"));
});

afterEach(async () => {
  await rm(workDir, { recursive: true, force: true });
});

async function withTimers<T>(promise: Promise<T>) {
  let settled = false;
  promise.then(
    () => {
      settled = true;
    },
    () => {
      settled = true;
    },
  );
  while (!settled) {
    jest.advanceTimersByTime(10_000);
    await tick();
  }
  return promise;
}

function setup({ rules = [] as Partial<Rule>[], size = 6 } = {}) {
  const task = {
    job: { id: 7, rules },
    fileName: "Movie (2020).avi",
    size,
    mediaInfo: {},
  } as unknown as Task;
  const uploads: { id: number; size: number; content: string }[] = [];
  const result = mock(async ({ params, query, body }: JobResult) => {
    const content = await new Response(body).text();
    uploads.push({ id: params.id, size: query.size, content });
  });
  const source = mock(
    async (
      _input: { id: number; offset: number },
      _options?: unknown,
    ): Promise<ReadableStream<Uint8Array>> => new Blob(["source"]).stream(),
  );
  const client = {
    jobs: { getSource: source, setResult: result },
  } as unknown as ApiClient;
  const transcode = mock(
    async (
      { sourcePath, outputPath }: TranscodeInput,
      { onProgress }: TranscodeOptions,
    ) => {
      const content = await Bun.file(sourcePath).text();
      onProgress(50);
      await Bun.write(outputPath, `${content} converted`);
    },
  );
  const logger = { info: mock(), error: mock(), flush: mock(async () => {}) };
  const options = {
    logger,
    signal: new AbortController().signal,
    onProgress: mock<TaskOptions["onProgress"]>(),
  };
  const run = () =>
    withTimers(processTask({ client, workDir }, task, transcode, options));
  return { run, options, transcode, source, result, uploads };
}

describe("processTask download recovery", () => {
  test("resumes from the bytes already written", async () => {
    const { run, source, uploads } = setup();
    let sent = false;
    source
      .mockImplementationOnce(
        async () =>
          new ReadableStream<Uint8Array>({
            pull(controller) {
              if (sent) return controller.error(new Error("connection lost"));
              sent = true;
              controller.enqueue(new TextEncoder().encode("sou"));
            },
          }),
      )
      .mockImplementationOnce(async (input) =>
        new Blob(["source".slice(input.offset)]).stream(),
      );

    await run();

    expect(source.mock.calls.map(([input]) => input)).toEqual([
      { id: 7, offset: 0 },
      { id: 7, offset: 3 },
    ]);
    expect(uploads[0]?.content).toBe("source converted");
  });

  test("fails after repeated attempts without progress", async () => {
    const { run, source } = setup();
    source.mockImplementation(async () => {
      throw new Error("down");
    });

    expect(run()).rejects.toThrow("down");
  });
});

describe("processTask", () => {
  test("uploads the transcoded download and cleans up", async () => {
    const { run, uploads } = setup();

    await run();

    expect(uploads).toEqual([{ id: 7, size: 16, content: "source converted" }]);
    expect(await readdir(workDir)).toEqual([]);
  });

  test("reports the progress of each phase", async () => {
    const { run, options } = setup();

    await run();

    expect(options.onProgress.mock.calls).toEqual([
      ["downloading", 100],
      ["transcoding", 50],
      ["transcoding", 100],
      ["uploading", 100],
    ]);
  });

  test("passes the abort signal to the transfers and the transcoding", async () => {
    const { run, options, source, transcode, result } = setup();

    await run();

    const { signal } = options;
    expect(source).toHaveBeenCalledWith({ id: 7, offset: 0 }, { signal });
    expect(transcode).toHaveBeenCalledWith(
      expect.anything(),
      expect.objectContaining({ signal }),
    );
    expect(result).toHaveBeenCalledWith(expect.anything(), { signal });
  });

  test.each([
    ["the container rule", true, "output.mp4"],
    ["the source when the rule is disabled", false, "output.avi"],
  ])("takes the output extension from %s", async (_, enabled, expected) => {
    const { run, transcode } = setup({
      rules: [{ type: "container", value: "mp4", enabled }],
    });

    await run();

    const [input] = transcode.mock.calls[0] as Parameters<typeof transcode>;
    expect(basename(input.sourcePath)).toBe("source.avi");
    expect(basename(input.outputPath)).toBe(expected);
  });

  test("starts from an empty job directory", async () => {
    const { run, transcode } = setup();
    await Bun.write(join(workDir, "job-7", "stale"), "x");
    let files: string[] = [];
    transcode.mockImplementationOnce(async ({ outputPath }) => {
      files = await readdir(join(workDir, "job-7"));
      await Bun.write(outputPath, "done");
    });

    await run();

    expect(files).toEqual(["source.avi"]);
  });

  test("rejects a download of the wrong size", async () => {
    const { run, transcode, result } = setup({ size: 100 });

    await expect(run()).rejects.toThrow("size");

    expect(transcode).not.toHaveBeenCalled();
    expect(result).not.toHaveBeenCalled();
    expect(await readdir(workDir)).toEqual([]);
  });

  test("cleans up when the transcoding fails", async () => {
    const { run, transcode, result } = setup();
    transcode.mockImplementationOnce(async () => {
      throw new Error("boom");
    });

    await expect(run()).rejects.toThrow("boom");

    expect(result).not.toHaveBeenCalled();
    expect(await readdir(workDir)).toEqual([]);
  });
});

describe("cleanWorkDir", () => {
  test("removes the job folders left behind and keeps the rest", async () => {
    await mkdir(join(workDir, "job-3"));
    await Bun.write(join(workDir, "job-3", "source.mkv"), "left");
    await Bun.write(join(workDir, "keep.txt"), "keep");

    await cleanWorkDir(workDir);

    expect(await readdir(workDir)).toEqual(["keep.txt"]);
  });

  test("ignores a missing work directory", async () => {
    await cleanWorkDir(join(workDir, "missing"));
  });
});
