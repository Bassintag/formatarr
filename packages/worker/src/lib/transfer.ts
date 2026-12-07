import { mkdir, readdir, rm, writeFile } from "node:fs/promises";
import { extname, join } from "node:path";
import type { ApiClient, Task } from "@formatarr/contract";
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
    const source = await client.jobs.getSource({ id: job.id }, { signal });
    await writeFile(
      sourcePath,
      source.pipeThrough(
        countBytes(size, (percent) => onProgress("downloading", percent)),
      ),
      { signal },
    );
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
