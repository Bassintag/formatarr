import { expect, test } from "bun:test";
import type {
  Integration,
  IntegrationCreate,
  Library,
  LibraryCreate,
  Worker,
  WorkerCreate,
} from "./index";

test("entities are assignable to their create schema", () => {
  const library = {} as Library;
  const integration = {} as Integration;
  const worker = {} as Worker;
  const values: [LibraryCreate, IntegrationCreate, WorkerCreate] = [
    library,
    integration,
    worker,
  ];
  expect(values).toHaveLength(3);
});
