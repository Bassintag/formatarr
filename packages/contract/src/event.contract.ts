import { eventIterator } from "@orpc/contract";
import { z } from "zod";
import { JobIdSchema, LibraryIdSchema, WorkerIdSchema } from "./ids";
import { JobSchema, JobStatusSchema } from "./job.contract";
import { orpc } from "./orpc";
import { ScanStatusSchema } from "./scan.contract";

export const AppEventSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("worker.connected"),
    id: WorkerIdSchema,
  }),
  z.object({
    type: z.literal("worker.disconnected"),
    id: WorkerIdSchema,
  }),
  z.object({
    type: z.literal("job.status"),
    id: JobIdSchema,
    status: JobStatusSchema,
  }),
  z.object({
    type: z.literal("job.progress"),
    id: JobIdSchema,
    progress: JobSchema.shape.progress,
  }),
  z.object({
    type: z.literal("scan.status"),
    id: LibraryIdSchema,
    status: ScanStatusSchema,
  }),
]);
export type AppEvent = z.infer<typeof AppEventSchema>;

export const eventsContract = orpc
  .route({ prefix: "/events", tags: ["events"] })
  .router({
    stream: orpc
      .route({ method: "GET", path: "/" })
      .output(eventIterator(AppEventSchema)),
  });
