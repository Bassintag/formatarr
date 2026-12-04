import { workerAuth } from "@/auth/auth.middleware";
import { orpc } from "@/lib/orpc";
import {
  connectWorker,
  disconnectWorker,
  dispatchTasks,
} from "@/task/task.lib";

const workerBase = orpc.tasks.use(workerAuth);

const stream = workerBase.stream.handler(async function* ({ context, signal }) {
  const { worker } = context;
  const messages = await connectWorker(context, worker.id, signal);
  try {
    await dispatchTasks(context);
    for await (const message of messages) {
      if (message.type === "close") return;
      yield message.task;
    }
  } finally {
    await disconnectWorker(context, worker.id);
  }
});

export const tasksRouter = orpc.tasks.router({
  stream,
});
