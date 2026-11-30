import { describe, expect, test } from "bun:test";
import { createTestCaller } from "@/testing/harness";
import { seedFile, seedJob, seedLibrary } from "@/testing/seed";

describe("queue.get", () => {
  test("counts the jobs of every status", async () => {
    const { call, db } = createTestCaller();
    const library = seedLibrary(db);
    const file = seedFile(db, library.id);
    for (const status of ["queued", "queued", "failed"] as const) {
      seedJob(db, file.id, [], { status });
    }

    expect(await call.queue.get()).toEqual({
      jobCounts: {
        queued: 2,
        running: 0,
        succeeded: 0,
        failed: 1,
        cancelled: 0,
      },
    });
  });

  test("requires a user", async () => {
    const { call } = createTestCaller({}, { authenticated: false });

    expect(call.queue.get()).rejects.toMatchObject({ code: "UNAUTHORIZED" });
  });
});
