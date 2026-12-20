import { mkdir, readdir, rm, writeFile } from "node:fs/promises";
import { extname, join } from "node:path";
import type { ApiClient, Task } from "@formatarr/contract";
import { retry } from "es-toolkit";
import type { Transcode } from "@/lib/ffmpeg/run";
import type { JobLogger } from "@/lib/logger";
import { countBytes, type Phase } from "@/lib/progress";

export type TransferContext = { client: ApiClient; workDir: string };

export type TaskOptions = {
  signal: AbortSignal;
  logger: JobLogger;
  onProgress: (phase: Phase, percent: number) => void;
};

function outputExtension({ job, fileName }: Task) {
  const container = job.rules.find(
    (rule) => rule.enabled && rule.type === "container",
  );
  return container ? `.${container.value}` : extname(fileName);
}

export async function cleanWorkDir(workDir: string) {
  const entries = await readdir(workDir).catch(() => []);
  await Promise.all(
    entries
      .filter((name) => name.startsWith("job-"))
      .map((name) => rm(join(workDir, name), { recursive: true, force: true })),
  );
}

const MAX_STALLED_ATTEMPTS = 5;

type DownloadOptions = Pick<TaskOptions, "signal" | "logger"> & {
  onProgress: (percent: number) => void;
};

async function downloadChunk(
  client: ApiClient,
  id: Task["job"]["id"],
  path: string,
  size: number,
  { signal, logger, onProgress }: DownloadOptions,
) {
  const offset = Bun.file(path).size;
  if (offset > 0) logger.info(`Resuming download at ${offset} bytes`);
  const source = await client.jobs.getSource({ id, offset }, { signal });
  await writeFile(
    path,
    source.pipeThrough(countBytes(size, onProgress, offset)),
    { signal, flag: "a" },
  );
  if (Bun.file(path).size < size) throw new Error("download ended early");
}

function downloadSource(
  client: ApiClient,
  id: Task["job"]["id"],
  path: string,
  size: number,
  options: DownloadOptions,
) {
  const { signal, logger } = options;
  let stalled = 0;
  let lastSize = Bun.file(path).size;
  return retry(() => downloadChunk(client, id, path, size, options), {
    signal,
    delay: () => Math.min(100 * 2 ** stalled, 10_000),
    shouldRetry: (error) => {
      const current = Bun.file(path).size;
      stalled = current > lastSize ? 0 : stalled + 1;
      lastSize = current;
      if (signal.aborted || stalled >= MAX_STALLED_ATTEMPTS) return false;
      logger.error(
        `Download interrupted: ${error instanceof Error ? error.message : error}`,
      );
      return true;
    },
  });
}

export async function processTask(
  { client, workDir }: TransferContext,
  task: Task,
  transcode: Transcode,
  { signal, logger, onProgress }: TaskOptions,
) {
  const { job, mediaInfo, fileName, size } = task;
  const dir = join(workDir, `job-${job.id}`);
  const sourcePath = join(dir, `source${extname(fileName)}`);
  const outputPath = join(dir, `output${outputExtension(task)}`);
  await rm(dir, { recursive: true, force: true });
  await mkdir(dir, { recursive: true });
  try {
    logger.info("Downloading source");
    await downloadSource(client, job.id, sourcePath, size, {
      signal,
      logger,
      onProgress: (percent) => onProgress("downloading", percent),
    });
    if (Bun.file(sourcePath).size !== size) {
      throw new Error("downloaded size does not match the source");
    }
    await transcode(
      { job, mediaInfo, sourcePath, outputPath },
      {
        signal,
        logger,
        onProgress: (percent) => onProgress("transcoding", percent),
      },
    );
    onProgress("transcoding", 100);
    const output = Bun.file(outputPath);
    logger.info("Uploading result");
    await logger.flush();
    return await client.jobs.setResult(
      {
        params: { id: job.id },
        query: { size: output.size },
        body: output
          .stream()
          .pipeThrough(
            countBytes(output.size, (percent) =>
              onProgress("uploading", percent),
            ),
          ),
      },
      { signal },
    );
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}
