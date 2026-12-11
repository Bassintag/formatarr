import { describe, expect, test } from "bun:test";
import { basename } from "node:path";
import type { AppEvent, WorkerId } from "@formatarr/contract";
import { eq } from "drizzle-orm";
import { files, jobs, workers } from "@/db/schema";
import { cancelJobs, interruptJobs } from "@/job/job.status";
import {
  claimTask,
  disconnectWorker,
  dispatchTasks,
  expireJobs,
} from "@/task/task.lib";
import { createTestContext } from "@/testing/harness";
import {
  sampleMediaInfo,
  seedFile,
  seedJob,
  seedLibrary,
  seedRule,
  seedWorker,
} from "@/testing/seed";

function setup() {
  const context = createTestContext();
  const { db } = context;
  const library = seedLibrary(db);
  const worker = seedWorker(db);
  const other = seedWorker(db, { tokenHash: "other" });
  const queue = (values: Parameters<typeof seedFile>[2] = {}) => {
    const file = seedFile(db, library.id, {
      status: "queued",
      mediaInfo: sampleMediaInfo,
      ...values,
    });
    return { file, job: seedJob(db, file.id) };
  };
  const assign = (
    workerId: WorkerId,
    status: "running" | "failed",
    values: Parameters<typeof seedJob>[3] = {},
  ) => {
    const file = seedFile(db, library.id, {
      status: "processing",
      mediaInfo: sampleMediaInfo,
    });
    const job = seedJob(db, file.id, [], { workerId, status, ...values });
    return { file, job };
  };
  const jobRow = (id: number) =>
    db
      .select()
      .from(jobs)
      .where(eq(jobs.id, id as never))
      .get();
  const fileRow = (id: number) =>
    db
      .select()
      .from(files)
      .where(eq(files.id, id as never))
      .get();
  const published: AppEvent[] = [];
  const publish = context.events.publish.bind(context.events);
  context.events.publish = async (name, event) => {
    published.push(event);
    await publish(name, event);
  };
  const connect = (id: WorkerId) => {
    const messages = context.workers.connect(id);
    if (!messages) throw new Error("already connected");
    return async () => {
      const { value } = await messages.next();
      return value?.type === "task" ? value.task.job.id : value?.type;
    };
  };
  return {
    context,
    db,
    library,
    worker,
    other,
    queue,
    assign,
    jobRow,
    fileRow,
    published,
    connect,
  };
}

describe("claimTask", () => {
  test("a job queued again waits behind the older ones", () => {
    const { context, db, library, worker } = setup();
    const add = (createdAt: Date) => {
      const file = seedFile(db, library.id, {
        status: "queued",
        mediaInfo: sampleMediaInfo,
      });
      return seedJob(db, file.id, [], { createdAt });
    };
    add(new Date(2000));
    const older = add(new Date(1000));

    expect(claimTask(context.db, worker.id)?.job.id).toBe(older.id);
  });

  test("assigns the oldest queued job to the worker", () => {
    const { context, db, library, worker, queue, fileRow } = setup();
    const rule = seedRule(db, library.id);
    const file = seedFile(db, library.id, {
      status: "queued",
      mediaInfo: sampleMediaInfo,
    });
    const first = seedJob(db, file.id, [rule.id]);
    queue();

    const task = claimTask(context.db, worker.id);

    expect(task).toMatchObject({
      fileName: basename(file.path),
      job: {
        id: first.id,
        status: "running",
        workerId: worker.id,
        startedAt: new Date(),
        rules: [{ id: rule.id }],
      },
    });
    expect(fileRow(file.id)?.status).toBe("processing");
  });

  test("describes the source file without exposing its path", () => {
    const { context, worker, queue } = setup();
    queue({ path: "/media/Movie (2020).mkv", size: 42 });

    const task = claimTask(context.db, worker.id);

    expect(task).toEqual({
      job: expect.anything(),
      fileName: "Movie (2020).mkv",
      size: 42,
      mediaInfo: sampleMediaInfo,
    });
  });

  test("leaves queued the jobs of files without media info", () => {
    const { context, worker, queue, jobRow } = setup();
    const { job } = queue({ mediaInfo: null });

    expect(claimTask(context.db, worker.id)).toBeUndefined();
    expect(jobRow(job.id)?.status).toBe("queued");
  });

  test("returns nothing when the queue is empty", () => {
    const { context, worker } = setup();

    expect(claimTask(context.db, worker.id)).toBeUndefined();
  });

  test("does not exceed the worker capacity", () => {
    const { context, worker, queue } = setup();
    queue();
    queue();

    expect(claimTask(context.db, worker.id)).toBeDefined();
    expect(claimTask(context.db, worker.id)).toBeUndefined();
  });

  test("never gives the same job to two workers", () => {
    const { context, worker, other, queue } = setup();
    queue();

    expect(claimTask(context.db, worker.id)).toBeDefined();
    expect(claimTask(context.db, other.id)).toBeUndefined();
  });

  test("skips ignored files and disabled libraries", () => {
    const { context, db, worker, queue } = setup();
    queue({ ignored: true });
    const disabled = seedLibrary(db, { enabled: false });
    const hidden = seedFile(db, disabled.id, {
      status: "queued",
      mediaInfo: sampleMediaInfo,
    });
    seedJob(db, hidden.id);

    expect(claimTask(context.db, worker.id)).toBeUndefined();
  });
});

describe("interruptJobs", () => {
  const interruption = { reason: "boom", maxRetries: 2 };

  test("releases every running job without a worker", () => {
    const { db, worker, other, assign, jobRow } = setup();
    const first = assign(worker.id, "running");
    const second = assign(other.id, "running");

    db.transaction((tx) => interruptJobs(tx, interruption));

    expect(jobRow(first.job.id)?.status).toBe("queued");
    expect(jobRow(second.job.id)?.status).toBe("queued");
  });

  test("only releases the running jobs of the worker", () => {
    const { db, worker, other, assign, jobRow, fileRow } = setup();
    const mine = assign(worker.id, "running");
    const failed = assign(worker.id, "failed");
    const theirs = assign(other.id, "running");

    const interrupted = db.transaction((tx) =>
      interruptJobs(tx, { ...interruption, workerId: worker.id }),
    );

    expect(interrupted).toEqual([{ id: mine.job.id, status: "queued" }]);
    expect(jobRow(mine.job.id)).toMatchObject({
      status: "queued",
      workerId: null,
    });
    expect(fileRow(mine.file.id)?.status).toBe("queued");
    expect(jobRow(failed.job.id)?.status).toBe("failed");
    expect(jobRow(theirs.job.id)?.status).toBe("running");
  });

  test("fails the job once the retries are exhausted", () => {
    const { db, worker, assign, jobRow, fileRow } = setup();
    const { job, file } = assign(worker.id, "running", { attempts: 3 });

    db.transaction((tx) => interruptJobs(tx, interruption));

    expect(jobRow(job.id)).toMatchObject({
      status: "failed",
      workerId: worker.id,
      error: "boom",
      finishedAt: new Date(),
    });
    expect(fileRow(file.id)?.status).toBe("failed");
  });

  test("does not count an interruption as an attempt", () => {
    const { db, worker, assign, jobRow } = setup();
    const { job } = assign(worker.id, "running", { attempts: 3 });

    db.transaction((tx) =>
      interruptJobs(tx, { ...interruption, countAttempt: false }),
    );

    expect(jobRow(job.id)).toMatchObject({ status: "queued", attempts: 2 });
  });

  test("never fails a worker that keeps disconnecting", async () => {
    const { context, worker, queue, connect, jobRow } = setup();
    const { job } = queue();

    for (let i = 0; i < 4; i++) {
      connect(worker.id);
      await dispatchTasks(context);
      await disconnectWorker(context, worker.id);
      expect(jobRow(job.id)).toMatchObject({ status: "queued", attempts: 0 });
    }
  });
});

describe("expireJobs", () => {
  const ago = (seconds: number) => new Date(Date.now() - seconds * 1000);

  function setupStalled(lastSeenAt: Date, startedAt = ago(120)) {
    const state = setup();
    const { db, worker, assign } = state;
    db.update(workers)
      .set({ lastSeenAt })
      .where(eq(workers.id, worker.id))
      .run();
    return {
      ...state,
      ...assign(worker.id, "running", { attempts: 1, startedAt }),
    };
  }

  test("requeues a silent job and closes its worker", async () => {
    const { context, worker, other, job, connect, jobRow, published } =
      setupStalled(ago(61));
    const frozen = connect(worker.id);

    await expireJobs(context);

    expect(await frozen()).toBe("close");
    expect(context.workers.isConnected(worker.id)).toBe(false);
    expect(jobRow(job.id)).toMatchObject({
      status: "queued",
      workerId: null,
    });
    expect(published).toEqual([
      { type: "job.status", id: job.id, status: "queued" },
    ]);

    connect(other.id);
    await dispatchTasks(context);

    expect(jobRow(job.id)?.workerId).toBe(other.id);
  });

  test("gives the expired job to another connected worker", async () => {
    const { context, worker, other, job, connect, jobRow } = setupStalled(
      ago(61),
    );
    connect(worker.id);
    connect(other.id);

    await expireJobs(context);

    expect(jobRow(job.id)).toMatchObject({
      status: "running",
      workerId: other.id,
    });
  });

  test.each([
    ["the worker was seen recently", ago(59), ago(120)],
    ["the job has just started", ago(120), ago(59)],
  ])("keeps the job when %s", async (_, lastSeenAt, startedAt) => {
    const { context, job, jobRow } = setupStalled(lastSeenAt, startedAt);

    await expireJobs(context);

    expect(jobRow(job.id)?.status).toBe("running");
  });

  test("follows the configured timeout", async () => {
    const { context, job, jobRow } = setupStalled(ago(61));
    await context.settings.update({ jobs: { timeoutSeconds: 90 } });

    await expireJobs(context);

    expect(jobRow(job.id)?.status).toBe("running");
  });
});

describe("dispatchTasks", () => {
  test("publishes the status of the assigned jobs", async () => {
    const { context, worker, queue, connect, published } = setup();
    connect(worker.id);
    const { job } = queue();

    await dispatchTasks(context);

    expect(published).toEqual([
      { type: "job.status", id: job.id, status: "running" },
    ]);
  });

  test("publishes nothing when the queue is empty", async () => {
    const { context, worker, connect, published } = setup();
    connect(worker.id);

    await dispatchTasks(context);

    expect(published).toEqual([]);
  });

  test("alternates between the connected workers", async () => {
    const { context, worker, other, queue, connect, jobRow } = setup();
    const first = connect(worker.id);
    const second = connect(other.id);
    const one = queue();

    await dispatchTasks(context);

    expect(await first()).toBe(one.job.id);
    context.db.delete(jobs).run();
    const two = queue();

    await dispatchTasks(context);

    expect(await second()).toBe(two.job.id);
    context.db.delete(jobs).run();
    const three = queue();

    await dispatchTasks(context);

    expect(await first()).toBe(three.job.id);
    expect(jobRow(three.job.id)?.workerId).toBe(worker.id);
  });

  test("gives one job to each free worker", async () => {
    const { context, worker, other, queue, connect, jobRow } = setup();
    const first = connect(worker.id);
    const second = connect(other.id);
    const jobsQueued = [queue(), queue(), queue()];

    await dispatchTasks(context);
    await dispatchTasks(context);

    expect(await first()).toBe(jobsQueued[0]?.job.id);
    expect(await second()).toBe(jobsQueued[1]?.job.id);
    expect(jobRow(jobsQueued[2]?.job.id as number)?.status).toBe("queued");
  });

  test("leaves jobs queued without a connected worker", async () => {
    const { context, queue, jobRow } = setup();
    const { job } = queue();

    await dispatchTasks(context);

    expect(jobRow(job.id)?.status).toBe("queued");
  });

  test("publishes the jobs requeued by a disconnection", async () => {
    const { context, worker, assign, connect, published } = setup();
    connect(worker.id);
    const { job } = assign(worker.id, "running");

    await disconnectWorker(context, worker.id);

    expect(published).toEqual([
      { type: "job.status", id: job.id, status: "queued" },
      { type: "worker.disconnected", id: worker.id },
    ]);
  });

  test("skips disabled workers", async () => {
    const { context, db, queue, connect, jobRow } = setup();
    const disabled = seedWorker(db, { tokenHash: "off", enabled: false });
    connect(disabled.id);
    const { job } = queue();

    await dispatchTasks(context);

    expect(jobRow(job.id)?.status).toBe("queued");
  });
});

describe("cancelJobs", () => {
  test("cancels the active jobs of the given files only", () => {
    const { db, worker, queue, assign, jobRow } = setup();
    const queued = queue();
    const running = assign(worker.id, "running");
    const failed = assign(worker.id, "failed");
    const untouched = queue();

    const cancelled = db.transaction((tx) =>
      cancelJobs(tx, [queued.file.id, running.file.id, failed.file.id]),
    );

    expect(cancelled).toEqual([queued.job.id, running.job.id]);
    expect(jobRow(running.job.id)).toMatchObject({
      status: "cancelled",
      finishedAt: new Date(),
    });
    expect(jobRow(failed.job.id)?.status).toBe("failed");
    expect(jobRow(untouched.job.id)?.status).toBe("queued");
  });
});
