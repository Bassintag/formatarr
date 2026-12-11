import { describe, expect, test } from "bun:test";
import type { JobStatus, Rule } from "@formatarr/contract";
import { jobLogs, jobs, rules } from "@/db/schema";
import { firstOrThrow } from "@/lib/db";
import { claimTask } from "@/task/task.lib";
import { createTestCaller } from "@/testing/harness";
import {
  sampleMediaInfo,
  seedFile,
  seedJob,
  seedLibrary,
  seedRule,
  seedWorker,
  unknownId,
} from "@/testing/seed";
import { hashWorkerToken } from "@/worker/worker.lib";

function setup() {
  const { call, db } = createTestCaller();
  const seedBase = () => {
    const library = seedLibrary(db);
    const worker = seedWorker(db);
    const file = (path: string) => seedFile(db, library.id, { path });
    return { library, worker, seedFile: file };
  };
  return { call, db, seedBase };
}

describe("jobs", () => {
  test("list filters by status, worker and file", async () => {
    const { call, db, seedBase } = setup();
    const { worker, seedFile } = seedBase();
    const a = seedFile("/a");
    const b = seedFile("/b");
    db.insert(jobs)
      .values([
        { fileId: a.id, status: "queued" },
        {
          fileId: seedFile("/c").id,
          workerId: worker.id,
          status: "running",
        },
        { fileId: b.id, status: "failed" },
      ])
      .run();
    const list = async (input: object) =>
      (await call.jobs.list({ page: 0, pageSize: 50, ...input })).items.map(
        (j) => j.status,
      );

    expect(await list({})).toEqual(["queued", "running", "failed"]);
    expect(await list({ status: ["running"] })).toEqual(["running"]);
    expect(await list({ status: ["running", "failed"] })).toEqual([
      "running",
      "failed",
    ]);
    expect(await list({ workerId: worker.id })).toEqual(["running"]);
    expect(await list({ fileId: b.id })).toEqual(["failed"]);
  });

  test("list shows queued jobs first, then the latest finished", async () => {
    const { call, db, seedBase } = setup();
    const { seedFile } = seedBase();
    const [older, second, latest, first] = [
      { status: "failed", finishedAt: new Date(1000) },
      { status: "queued", createdAt: new Date(2000) },
      { status: "succeeded", finishedAt: new Date(2000) },
      { status: "queued", createdAt: new Date(1000) },
    ].map((values, index) =>
      seedJob(
        db,
        seedFile(`/${index}`).id,
        [],
        values as Parameters<typeof seedJob>[3],
      ),
    );

    const page = await call.jobs.list({ page: 0, pageSize: 50 });

    expect(page.items.map((job) => job.id)).toEqual(
      [first, second, latest, older].map((job) => job?.id) as never,
    );
  });

  test("list paginates and reports the total", async () => {
    const { call, db, seedBase } = setup();
    const { seedFile } = seedBase();
    db.insert(jobs)
      .values(["/a", "/b", "/c"].map((path) => ({ fileId: seedFile(path).id })))
      .run();

    const page = await call.jobs.list({ page: 1, pageSize: 2 });

    expect(page.total).toBe(3);
    expect(page.items).toHaveLength(1);
  });

  test("list reports the filtered total", async () => {
    const { call, db, seedBase } = setup();
    const { seedFile } = seedBase();
    db.insert(jobs)
      .values([
        { fileId: seedFile("/a").id, status: "failed" },
        { fileId: seedFile("/b").id, status: "failed" },
        { fileId: seedFile("/c").id, status: "succeeded" },
      ])
      .run();

    const page = await call.jobs.list({
      page: 0,
      pageSize: 1,
      status: ["failed"],
    });

    expect(page.total).toBe(2);
    expect(page.items).toHaveLength(1);
  });

  test("list past the last page is empty but keeps the total", async () => {
    const { call, db, seedBase } = setup();
    const { seedFile } = seedBase();
    seedJob(db, seedFile("/a").id);

    const page = await call.jobs.list({ page: 1, pageSize: 1 });

    expect(page).toEqual({ items: [], total: 1 });
  });

  test("get returns the job", async () => {
    const { call, db, seedBase } = setup();
    const { library, seedFile } = seedBase();
    const file = seedFile("/a");
    const rule = seedRule(db, library.id, { type: "maxBitrate", value: 8000 });
    const job = seedJob(db, file.id, [rule.id]);

    expect(await call.jobs.get({ id: job.id })).toEqual({
      id: job.id,
      fileId: file.id,
      rules: [rule as Rule],
      workerId: null,
      status: "queued",
      progress: 0,
      attempts: 0,
      error: null,
      createdAt: job.createdAt,
      startedAt: null,
      finishedAt: null,
      file: {
        path: "/a",
        size: 1,
        mediaInfo: null,
        library: { name: "lib" },
      },
      worker: null,
    });
  });

  test("remove deletes the job and keeps the file", async () => {
    const { call, db, seedBase } = setup();
    const { seedFile } = seedBase();
    const file = seedFile("/a");
    const job = firstOrThrow(
      db.insert(jobs).values({ fileId: file.id }).returning(),
    );

    await call.jobs.remove({ id: job.id });

    expect(await call.files.get({ id: file.id })).toMatchObject({
      id: file.id,
    });
    expect(call.jobs.get({ id: job.id })).rejects.toMatchObject({
      code: "NOT_FOUND",
    });
    expect(call.jobs.remove({ id: job.id })).rejects.toMatchObject({
      code: "NOT_FOUND",
    });
  });

  test.each([
    ["queued", "queued"],
    ["running", "processing"],
  ] as const)("remove releases the file of a %s job", async (status, state) => {
    const { call, db, seedBase } = setup();
    const { library } = seedBase();
    const file = seedFile(db, library.id, { status: state });
    const job = seedJob(db, file.id, [], { status });

    await call.jobs.remove({ id: job.id });

    expect(await call.files.get({ id: file.id })).toMatchObject({
      status: "pending",
    });
  });

  test("remove keeps the file status of a finished job", async () => {
    const { call, db, seedBase } = setup();
    const { library } = seedBase();
    const file = seedFile(db, library.id, { status: "failed" });
    const job = seedJob(db, file.id, [], { status: "failed" });

    await call.jobs.remove({ id: job.id });

    expect(await call.files.get({ id: file.id })).toMatchObject({
      status: "failed",
    });
  });

  test("deleting a rule removes it from the job and deleting the job keeps the rule", async () => {
    const { call, db, seedBase } = setup();
    const { library, seedFile } = seedBase();
    const file = seedFile("/a");
    const keep = seedRule(db, library.id, { type: "container", value: "mkv" });
    const drop = seedRule(db, library.id, { type: "maxBitrate", value: 1 });
    const job = seedJob(db, file.id, [keep.id, drop.id]);

    await call.libraries.update({
      id: library.id,
      rules: [{ enabled: true, type: "container", value: "mkv" }],
    });

    expect(
      (await call.jobs.get({ id: job.id })).rules.map((r) => r.id),
    ).toEqual([keep.id]);
    await call.jobs.remove({ id: job.id });
    expect(
      (await call.libraries.get({ id: library.id })).rules.map((r) => r.id),
    ).toEqual([keep.id]);
  });

  test("get of a missing job returns NOT_FOUND", async () => {
    const { call } = setup();
    expect(call.jobs.get({ id: unknownId })).rejects.toMatchObject({
      code: "NOT_FOUND",
    });
  });
});

describe("jobs.update", () => {
  function setupRunning({ attempts = 3 } = {}) {
    const { call, context, db } = createTestCaller();
    const library = seedLibrary(db);
    const file = seedFile(db, library.id, { status: "processing" });
    const asWorker = (token: string) => {
      const worker = seedWorker(db, { tokenHash: hashWorkerToken(token) });
      const request = new Request("http://localhost", {
        headers: { authorization: `Bearer ${token}` },
      });
      return { worker, call: createTestCaller({ ...context, request }).call };
    };
    const owner = asWorker("owner");
    const job = seedJob(db, file.id, [], {
      workerId: owner.worker.id,
      status: "running",
      attempts,
    });
    return { call, context, file, job, owner, asWorker };
  }

  test("reports progress", async () => {
    const { job, owner } = setupRunning();

    const updated = await owner.call.jobs.update({ id: job.id, progress: 40 });

    expect(updated).toMatchObject({
      status: "running",
      progress: 40,
      finishedAt: null,
    });
  });

  test("failure completes the job and the file", async () => {
    const { call, file, job, owner } = setupRunning();
    const updated = await owner.call.jobs.update({
      id: job.id,
      progress: 40,
      status: "failed",
      error: "boom",
    });

    expect(updated).toMatchObject({
      status: "failed",
      progress: 40,
      error: "boom",
      finishedAt: new Date(),
    });
    expect(await call.files.get({ id: file.id })).toMatchObject({
      status: "failed",
    });
  });

  test("failure requeues the job while retries remain", async () => {
    const { call, file, job, owner } = setupRunning({ attempts: 2 });

    const updated = await owner.call.jobs.update({
      id: job.id,
      progress: 40,
      status: "failed",
      error: "boom",
    });

    expect(updated).toMatchObject({
      status: "queued",
      workerId: null,
      progress: 0,
      error: null,
      finishedAt: null,
    });
    expect(await call.files.get({ id: file.id })).toMatchObject({
      status: "queued",
    });
    expect(await call.jobs.listLogs({ id: job.id })).toEqual([
      { message: "boom", createdAt: expect.any(Date) },
    ]);
  });

  test("retries follow the settings", async () => {
    const { call, job, owner } = setupRunning({ attempts: 1 });
    await call.settings.update({ jobs: { maxRetries: 0 } });

    const updated = await owner.call.jobs.update({
      id: job.id,
      progress: 0,
      status: "failed",
    });

    expect(updated).toMatchObject({ status: "failed", error: "Failed" });
  });

  test("heartbeats mark the worker as seen", async () => {
    const { call, job, owner } = setupRunning();

    await owner.call.jobs.update({ id: job.id, progress: 1 });

    expect(await call.workers.get({ id: owner.worker.id })).toMatchObject({
      lastSeenAt: new Date(),
    });
  });

  test("another worker is rejected", async () => {
    const { job, asWorker } = setupRunning();

    expect(
      asWorker("other").call.jobs.update({ id: job.id, progress: 1 }),
    ).rejects.toMatchObject({ code: "NOT_FOUND" });
  });

  test("a finished job cannot be updated again", async () => {
    const { job, owner } = setupRunning();
    const update = { id: job.id, progress: 100 };
    await owner.call.jobs.update({ ...update, status: "failed" });

    expect(
      owner.call.jobs.update({ ...update, status: "failed" }),
    ).rejects.toMatchObject({ code: "NOT_FOUND" });
  });

  test("unknown jobs are not found", async () => {
    const { owner } = setupRunning();

    expect(
      owner.call.jobs.update({ id: unknownId, progress: 1 }),
    ).rejects.toMatchObject({ code: "NOT_FOUND" });
  });

  test("anonymous callers are rejected", async () => {
    const { context, job } = setupRunning();
    const { call } = createTestCaller(context, { authenticated: false });

    expect(call.jobs.update({ id: job.id, progress: 1 })).rejects.toMatchObject(
      { code: "UNAUTHORIZED" },
    );
  });

  test("users cannot report progress or failures", async () => {
    const { call, job } = setupRunning();

    for (const changes of [
      { progress: 1 },
      { status: "failed" as const },
      { status: "cancelled" as const, progress: 1 },
      { status: "cancelled" as const, error: "boom" },
    ]) {
      expect(
        call.jobs.update({ id: job.id, ...changes }),
      ).rejects.toMatchObject({ code: "FORBIDDEN" });
    }
  });

  test("workers cannot cancel a job", async () => {
    const { job, owner } = setupRunning();

    expect(
      owner.call.jobs.update({ id: job.id, status: "cancelled" }),
    ).rejects.toMatchObject({ code: "FORBIDDEN" });
  });

  test("workers must report a progress", async () => {
    const { job, owner } = setupRunning();

    expect(owner.call.jobs.update({ id: job.id })).rejects.toMatchObject({
      code: "BAD_REQUEST",
    });
  });

  test("a user cancels a running job and releases the file", async () => {
    const { call, file, job, owner } = setupRunning();

    const updated = await call.jobs.update({
      id: job.id,
      status: "cancelled",
    });

    expect(updated).toMatchObject({
      status: "cancelled",
      finishedAt: new Date(),
    });
    expect(await call.files.get({ id: file.id })).toMatchObject({
      status: "pending",
    });
    expect(await call.jobs.listLogs({ id: job.id })).toEqual([
      { message: "Cancelled", createdAt: expect.any(Date) },
    ]);
    expect(
      owner.call.jobs.update({ id: job.id, progress: 50 }),
    ).rejects.toMatchObject({ code: "NOT_FOUND" });
  });

  test("a user cancels a queued job", async () => {
    const { call, db } = createTestCaller();
    const library = seedLibrary(db);
    const file = seedFile(db, library.id, { status: "queued" });
    const job = seedJob(db, file.id);

    await call.jobs.update({ id: job.id, status: "cancelled" });

    expect(await call.jobs.get({ id: job.id })).toMatchObject({
      status: "cancelled",
    });
    expect(await call.files.get({ id: file.id })).toMatchObject({
      status: "pending",
    });
  });

  test("a finished job cannot be cancelled", async () => {
    const { call, db } = createTestCaller();
    const library = seedLibrary(db);
    const file = seedFile(db, library.id, { status: "done" });
    const job = seedJob(db, file.id, [], { status: "succeeded" });

    expect(
      call.jobs.update({ id: job.id, status: "cancelled" }),
    ).rejects.toMatchObject({ code: "NOT_FOUND" });
  });
});

describe("jobs.update retry", () => {
  function setupFailed(
    values: Parameters<typeof seedFile>[2] = {},
    overrides: Parameters<typeof createTestCaller>[0] = {},
  ) {
    const { call, context, db } = createTestCaller(overrides);
    const library = seedLibrary(db);
    const rule = seedRule(db, library.id, { type: "container", value: "mp4" });
    const file = seedFile(db, library.id, {
      status: "failed",
      mediaInfo: sampleMediaInfo,
      ...values,
    });
    const worker = seedWorker(db);
    const job = seedJob(db, file.id, [], {
      workerId: worker.id,
      status: "failed",
      progress: 40,
      attempts: 3,
      error: "boom",
      createdAt: new Date(1000),
      startedAt: new Date(2000),
      finishedAt: new Date(3000),
    });
    db.insert(jobLogs).values({ jobId: job.id, message: "boom" }).run();
    const retry = () => call.jobs.update({ id: job.id, status: "queued" });
    return { call, context, db, file, job, rule, retry };
  }

  test.each(["failed", "cancelled"] as const)(
    "resets a %s job",
    async (status) => {
      const { call, db, file, job, rule, retry } = setupFailed();
      db.update(jobs).set({ status }).run();

      const updated = await retry();

      expect(updated).toMatchObject({
        id: job.id,
        status: "queued",
        workerId: null,
        progress: 0,
        attempts: 0,
        error: null,
        createdAt: new Date(),
        startedAt: null,
        finishedAt: null,
        rules: [{ id: rule.id }],
      });
      expect(await call.jobs.listLogs({ id: job.id })).toEqual([]);
      expect(await call.files.get({ id: file.id })).toMatchObject({
        status: "queued",
      });
      expect((await call.jobs.list({ page: 0, pageSize: 50 })).total).toBe(1);
    },
  );

  test("succeeds the job of a file that already satisfies the rules", async () => {
    const { call, db, file, job, retry } = setupFailed();
    db.update(rules).set({ value: "mkv" }).run();

    expect(await retry()).toMatchObject({
      id: job.id,
      status: "succeeded",
      progress: 100,
      error: null,
      finishedAt: new Date(),
      rules: [],
    });
    expect(
      (await call.jobs.listLogs({ id: job.id })).map((log) => log.message),
    ).toEqual(["boom", "Succeeded: rules already satisfied"]);
    expect(await call.files.get({ id: file.id })).toMatchObject({
      status: "done",
    });
  });

  test("probes again a file without media info", async () => {
    const { call, file, retry } = setupFailed({ mediaInfo: null });

    expect((await retry()).status).toBe("queued");
    expect((await call.files.get({ id: file.id })).mediaInfo).not.toBeNull();
  });

  test("leaves failed a file that still cannot be probed", async () => {
    const { call, file, job, retry } = setupFailed(
      { mediaInfo: null },
      {
        probe: async () => {
          throw new Error("corrupted");
        },
      },
    );

    await expect(retry()).rejects.toMatchObject({ code: "CONFLICT" });

    expect(await call.files.get({ id: file.id })).toMatchObject({
      status: "failed",
    });
    expect(await call.jobs.get({ id: job.id })).toMatchObject({
      status: "failed",
    });
  });

  test.each(["queued", "running", "succeeded"] as const)(
    "refuses a %s job",
    async (status) => {
      const { call, db, file, retry } = setupFailed({ status: "processing" });
      db.update(jobs).set({ status }).run();

      await expect(retry()).rejects.toMatchObject({ code: "NOT_FOUND" });

      expect(await call.files.get({ id: file.id })).toMatchObject({
        status: "processing",
      });
    },
  );

  test("an unknown job is not found", async () => {
    const { call } = setup();

    await expect(
      call.jobs.update({ id: unknownId, status: "queued" }),
    ).rejects.toMatchObject({ code: "NOT_FOUND" });
  });
});

function setupLogs(status: JobStatus = "queued") {
  const { call, context, db } = createTestCaller();
  const asWorker = (token: string) => {
    const worker = seedWorker(db, {
      name: token,
      tokenHash: hashWorkerToken(token),
    });
    const request = new Request("http://localhost", {
      headers: { authorization: `Bearer ${token}` },
    });
    return { worker, call: createTestCaller({ ...context, request }).call };
  };
  const owner = asWorker("owner");
  const library = seedLibrary(db);
  const file = seedFile(db, library.id, {
    status: "queued",
    mediaInfo: sampleMediaInfo,
  });
  const job = seedJob(db, file.id, [], {
    status,
    workerId: status === "queued" ? null : owner.worker.id,
  });
  const messages = async () =>
    (await call.jobs.listLogs({ id: job.id })).map((log) => log.message);
  return { call, db, job, owner, asWorker, messages };
}

describe("jobs.logs", () => {
  test("a missing job is not found", async () => {
    const { call } = setupLogs();

    await expect(call.jobs.listLogs({ id: unknownId })).rejects.toMatchObject({
      code: "NOT_FOUND",
    });
  });

  test("keeps the history of every attempt", async () => {
    const { call, db, job, owner, messages } = setupLogs();
    await call.settings.update({ jobs: { maxRetries: 1 } });

    for (const error of ["first", "second"]) {
      claimTask(db, owner.worker.id);
      await owner.call.jobs.update({
        id: job.id,
        progress: 0,
        status: "failed",
        error,
      });
    }

    expect(await messages()).toEqual([
      "Attempt 1 started on worker owner",
      "first",
      "Attempt 2 started on worker owner",
      "second",
    ]);
    expect(await call.jobs.get({ id: job.id })).toMatchObject({
      status: "failed",
      attempts: 2,
    });
  });
});

describe("jobs.createLog", () => {
  test("appends a line to the running job", async () => {
    const { job, owner, messages } = setupLogs("running");

    await owner.call.jobs.createLog({ id: job.id, message: "hello" });

    expect(await messages()).toEqual(["hello"]);
  });

  test("rejects another worker", async () => {
    const { job, asWorker, messages } = setupLogs("running");

    await expect(
      asWorker("other").call.jobs.createLog({ id: job.id, message: "hello" }),
    ).rejects.toMatchObject({ code: "NOT_FOUND" });

    expect(await messages()).toEqual([]);
  });

  test("rejects a finished job", async () => {
    const { job, owner } = setupLogs("failed");

    await expect(
      owner.call.jobs.createLog({ id: job.id, message: "hello" }),
    ).rejects.toMatchObject({ code: "NOT_FOUND" });
  });

  test("rejects an empty message", async () => {
    const { job, owner } = setupLogs("running");

    await expect(
      owner.call.jobs.createLog({ id: job.id, message: "" }),
    ).rejects.toMatchObject({ code: "BAD_REQUEST" });
  });

  test("rejects user credentials", async () => {
    const { call, job } = setupLogs("running");

    await expect(
      call.jobs.createLog({ id: job.id, message: "hello" }),
    ).rejects.toMatchObject({ code: "UNAUTHORIZED" });
  });
});
