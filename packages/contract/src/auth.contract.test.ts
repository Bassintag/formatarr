import { expect, test } from "bun:test";
import { contract, getAuthMeta } from "./index";

test("auth is required by default", () => {
  expect(getAuthMeta(contract.settings.get)?.kind).toBe("user");
  expect(getAuthMeta(contract.workers.list)?.kind).toBe("user");
});

test("health, setup and auth entry points are public", () => {
  expect(getAuthMeta(contract.health.check)?.kind).toBeNull();
  expect(getAuthMeta(contract.setup.get)?.kind).toBeNull();
  expect(getAuthMeta(contract.setup.create)?.kind).toBeNull();
  expect(getAuthMeta(contract.auth.login)?.kind).toBeNull();
  expect(getAuthMeta(contract.auth.refresh)?.kind).toBeNull();
});

test("job updates accept a user or a worker", () => {
  expect(getAuthMeta(contract.jobs.update)?.kind).toBe("userOrWorker");
});

test("worker routes authenticate with a worker token", () => {
  expect(getAuthMeta(contract.tasks.stream)?.kind).toBe("worker");
  expect(getAuthMeta(contract.jobs.source)?.kind).toBe("worker");
  expect(getAuthMeta(contract.jobs.result)?.kind).toBe("worker");
});
