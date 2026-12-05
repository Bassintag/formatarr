import { VERSION } from "@formatarr/contract/version";
import { env } from "@/lib/env";
import { detectAccelerators } from "@/lib/ffmpeg/encoders";
import { createTranscoder } from "@/lib/ffmpeg/run";
import { runJob } from "@/lib/job";
import { errorMessage } from "@/lib/logger";
import { client } from "@/lib/orpc";
import { consumeTasks } from "@/lib/task";
import { cleanWorkDir } from "@/lib/transfer";

const accelerators = env.HARDWARE_ACCELERATION
  ? await detectAccelerators(env.FFMPEG_PATH)
  : {};
console.log("hardware encoders:", accelerators);

console.log("worker version:", VERSION);
try {
  const health = await client.health.check();
  if (health.version !== VERSION) {
    console.warn(`version mismatch: worker ${VERSION}, api ${health.version}`);
  }
} catch (error) {
  console.warn("could not check the api version:", errorMessage(error));
}

const context = {
  client,
  workDir: env.WORK_DIR,
  transcode: createTranscoder(env.FFMPEG_PATH, accelerators),
};

await cleanWorkDir(env.WORK_DIR);
await consumeTasks((task, signal) => runJob(context, task, signal));
