import { beforeEach, expect, spyOn, test } from "bun:test";
import { createTestCaller } from "@/testing/harness";

const credentials = { username: "admin", password: "hunter2" };

beforeEach(() => {
  spyOn(Bun.password, "hash").mockImplementation(
    async (password) => `hash:${password}`,
  );
});

test("setup creates credentials once and returns usable tokens", async () => {
  const { call, context } = createTestCaller({}, { authenticated: false });
  expect(await call.setup.get()).toEqual({ complete: false });

  const result = await call.setup.create(credentials);
  expect(result.complete).toBe(true);
  expect(await call.setup.get()).toEqual({ complete: true });
  expect((await context.settings.read()).auth.username).toBe("admin");

  expect(call.setup.create(credentials)).rejects.toMatchObject({
    code: "CONFLICT",
  });

  const authed = createTestCaller({
    ...context,
    request: new Request("http://localhost", {
      headers: { authorization: `Bearer ${result.accessToken}` },
    }),
  });
  expect((await authed.call.settings.get()).auth.username).toBe("admin");
});
